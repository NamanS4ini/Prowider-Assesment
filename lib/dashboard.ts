import { LeadModel, ProviderModel } from "@/lib/models";
import { ensureSeedData } from "@/lib/seed";

export async function getDashboardSnapshot() {
  await ensureSeedData();

  const providers = await ProviderModel.find()
    .sort({ providerNumber: 1 })
    .lean();
  const leads = await LeadModel.find()
    .sort({ createdAt: -1 })
    .populate(
      "assignedProviderIds",
      "name providerNumber remainingQuota receivedCount",
    )
    .lean();

  return {
    providers: providers.map((provider) => ({
      id: provider._id.toString(),
      providerNumber: provider.providerNumber,
      name: provider.name,
      serviceTypes: provider.serviceTypes,
      monthlyQuota: provider.monthlyQuota,
      remainingQuota: provider.remainingQuota,
      receivedCount: provider.receivedCount,
    })),
    leads: leads.map((lead) => ({
      id: lead._id.toString(),
      customerName: lead.customerName,
      phone: lead.phone,
      city: lead.city,
      serviceType: lead.serviceType,
      description: lead.description,
      createdAt: lead.createdAt,
      assignedProviderNumbers: lead.assignedProviderNumbers,
      assignedProviders: (
        lead.assignedProviderIds as Array<{
          name: string;
          providerNumber: number;
        }>
      ).map((provider) => ({
        name: provider.name,
        providerNumber: provider.providerNumber,
      })),
    })),
  };
}
