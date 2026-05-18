import mongoose from "mongoose";

import {
  FAIR_POOL_MAP,
  MANDATORY_PROVIDER_MAP,
  normalizePhone,
} from "@/lib/business";
import { connectDb } from "@/lib/db";
import {
  AllocationStateModel,
  LeadModel,
  ProviderModel,
  type ProviderDocument,
} from "@/lib/models";
import { ensureSeedData } from "@/lib/seed";

export type CreateLeadInput = {
  customerName: string;
  phone: string;
  city: string;
  serviceType: number;
  description: string;
};

export type LeadResult =
  | { ok: true; leadId: string }
  | { ok: false; status: number; message: string };

function isDuplicateError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

async function getProvidersByNumbers(
  providerNumbers: number[],
  session: mongoose.ClientSession,
) {
  const providers = await ProviderModel.find({
    providerNumber: { $in: providerNumbers },
  }).session(session);
  return new Map(
    providers.map((provider) => [provider.providerNumber, provider]),
  );
}

async function pickFairProviders(
  serviceType: number,
  neededSlots: number,
  mandatoryProviderNumbers: number[],
  currentProviders: Map<number, ProviderDocument>,
  session: mongoose.ClientSession,
) {
  const pool = FAIR_POOL_MAP[serviceType] ?? [];
  const allocationState = await AllocationStateModel.findOne({
    serviceType,
  }).session(session);

  if (!allocationState) {
    throw new Error(`Missing allocation state for service ${serviceType}`);
  }

  const selected: ProviderDocument[] = [];
  let cursor = allocationState.cursor;

  for (let slot = 0; slot < neededSlots; slot += 1) {
    if (pool.length === 0) {
      break;
    }

    let foundIndex = -1;

    for (let step = 0; step < pool.length; step += 1) {
      const poolIndex = (cursor + step) % pool.length;
      const providerNumber = pool[poolIndex];
      const provider = currentProviders.get(providerNumber);

      if (
        !provider ||
        mandatoryProviderNumbers.includes(providerNumber) ||
        provider.remainingQuota <= 0
      ) {
        continue;
      }

      foundIndex = poolIndex;
      selected.push(provider);
      currentProviders.set(providerNumber, {
        ...provider,
        receivedCount: provider.receivedCount + 1,
        remainingQuota: provider.remainingQuota - 1,
      });
      break;
    }

    if (foundIndex === -1) {
      break;
    }

    cursor = (foundIndex + 1) % pool.length;
  }

  await AllocationStateModel.updateOne(
    { serviceType },
    { $set: { cursor } },
  ).session(session);

  return selected;
}

export async function createLeadAndAssignProviders(
  input: CreateLeadInput,
): Promise<LeadResult> {
  await connectDb();
  await ensureSeedData();

  const phoneNormalized = normalizePhone(input.phone);
  if (!phoneNormalized) {
    return { ok: false, status: 400, message: "Phone number is required." };
  }

  const serviceType = Number(input.serviceType);
  if (![1, 2, 3].includes(serviceType)) {
    return { ok: false, status: 400, message: "Select a valid service type." };
  }

  const session = await mongoose.startSession();

  try {
    let createdLeadId = "";

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await session.withTransaction(async () => {
          const mandatoryProviderNumbers =
            MANDATORY_PROVIDER_MAP[serviceType] ?? [];
          const providerNumbers = [
            ...new Set([
              ...mandatoryProviderNumbers,
              ...(FAIR_POOL_MAP[serviceType] ?? []),
            ]),
          ];

          const currentProviders = await getProvidersByNumbers(
            providerNumbers,
            session,
          );
          const mandatoryAssignments = mandatoryProviderNumbers
            .map((providerNumber) => currentProviders.get(providerNumber))
            .filter((provider): provider is ProviderDocument =>
              Boolean(provider && provider.remainingQuota > 0),
            );

          const lead = await LeadModel.create(
            [
              {
                customerName: input.customerName,
                phone: input.phone,
                phoneNormalized,
                city: input.city,
                serviceType,
                description: input.description,
                assignedProviderIds: [],
                assignedProviderNumbers: [],
              },
            ],
            { session },
          );

          const leadDoc = lead[0];
          const fairAssignments = await pickFairProviders(
            serviceType,
            Math.max(0, 3 - mandatoryAssignments.length),
            mandatoryProviderNumbers,
            currentProviders,
            session,
          );

          const allAssignments = [
            ...mandatoryAssignments,
            ...fairAssignments,
          ].slice(0, 3);
          const uniqueAssignments = Array.from(
            new Map(
              allAssignments.map((provider) => [
                provider.providerNumber,
                provider,
              ]),
            ).values(),
          );

          if (uniqueAssignments.length !== 3) {
            throw new Error("Not enough provider capacity for this lead.");
          }

          for (const provider of uniqueAssignments) {
            await ProviderModel.updateOne(
              { _id: provider._id },
              {
                $inc: { receivedCount: 1, remainingQuota: -1 },
              },
              { session },
            );
          }

          leadDoc.assignedProviderIds = uniqueAssignments.map(
            (provider) => provider._id,
          );
          leadDoc.assignedProviderNumbers = uniqueAssignments.map(
            (provider) => provider.providerNumber,
          );
          await leadDoc.save({ session });

          createdLeadId = leadDoc._id.toString();
        });
        break;
      } catch (error) {
        const errorObject = error as { errorLabels?: string[]; code?: number };
        const canRetry =
          errorObject?.errorLabels?.includes("TransientTransactionError") ||
          errorObject?.errorLabels?.includes(
            "UnknownTransactionCommitResult",
          ) ||
          errorObject?.code === 112;

        if (!canRetry || attempt === 2) {
          throw error;
        }
      }
    }

    return { ok: true, leadId: createdLeadId };
  } catch (error) {
    if (isDuplicateError(error)) {
      return {
        ok: false,
        status: 409,
        message:
          "This phone number already has a lead for the selected service.",
      };
    }

    const message =
      error instanceof Error ? error.message : "Failed to create lead.";
    return { ok: false, status: 400, message };
  } finally {
    await session.endSession();
  }
}
