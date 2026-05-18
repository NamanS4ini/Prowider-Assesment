import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

import { MONTHLY_QUOTA } from "@/lib/business";

const ServiceSchema = new Schema(
  {
    serviceType: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true },
  },
  { timestamps: true },
);

const ProviderSchema = new Schema(
  {
    providerNumber: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true },
    serviceTypes: { type: [Number], required: true },
    monthlyQuota: { type: Number, required: true, default: MONTHLY_QUOTA },
    receivedCount: { type: Number, required: true, default: 0 },
    remainingQuota: { type: Number, required: true, default: MONTHLY_QUOTA },
  },
  { timestamps: true },
);

const LeadSchema = new Schema(
  {
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    phoneNormalized: { type: String, required: true },
    city: { type: String, required: true },
    serviceType: { type: Number, required: true, index: true },
    description: { type: String, required: true },
    assignedProviderIds: [
      { type: Schema.Types.ObjectId, ref: "Provider", required: true },
    ],
    assignedProviderNumbers: [{ type: Number, required: true }],
  },
  { timestamps: true },
);

LeadSchema.index({ phoneNormalized: 1, serviceType: 1 }, { unique: true });

const AllocationStateSchema = new Schema(
  {
    serviceType: { type: Number, required: true, unique: true, index: true },
    cursor: { type: Number, required: true, default: 0 },
  },
  { timestamps: true },
);

const WebhookEventSchema = new Schema(
  {
    eventKey: { type: String, required: true, unique: true, index: true },
    eventType: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

export type ProviderDocument = InferSchemaType<typeof ProviderSchema> & {
  _id: Types.ObjectId;
};
export type LeadDocument = InferSchemaType<typeof LeadSchema> & {
  _id: Types.ObjectId;
};

export const ServiceModel = models.Service ?? model("Service", ServiceSchema);
export const ProviderModel =
  models.Provider ?? model("Provider", ProviderSchema);
export const LeadModel = models.Lead ?? model("Lead", LeadSchema);
export const AllocationStateModel =
  models.AllocationState ?? model("AllocationState", AllocationStateSchema);
export const WebhookEventModel =
  models.WebhookEvent ?? model("WebhookEvent", WebhookEventSchema);
