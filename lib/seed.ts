import { MONTHLY_QUOTA, PROVIDERS, SERVICES } from "@/lib/business";
import { connectDb } from "@/lib/db";
import {
  AllocationStateModel,
  ProviderModel,
  ServiceModel,
} from "@/lib/models";

export async function ensureSeedData() {
  await connectDb();

  await Promise.all(
    SERVICES.map((service) =>
      ServiceModel.updateOne(
        { serviceType: service.serviceType },
        { $setOnInsert: service },
        { upsert: true },
      ),
    ),
  );

  await Promise.all(
    PROVIDERS.map((provider) =>
      ProviderModel.updateOne(
        { providerNumber: provider.providerNumber },
        {
          $setOnInsert: {
            ...provider,
            monthlyQuota: MONTHLY_QUOTA,
            receivedCount: 0,
            remainingQuota: MONTHLY_QUOTA,
          },
        },
        { upsert: true },
      ),
    ),
  );

  await Promise.all(
    SERVICES.map((service) =>
      AllocationStateModel.updateOne(
        { serviceType: service.serviceType },
        { $setOnInsert: { serviceType: service.serviceType, cursor: 0 } },
        { upsert: true },
      ),
    ),
  );
}
