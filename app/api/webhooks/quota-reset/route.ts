import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { MONTHLY_QUOTA } from "@/lib/business";
import { connectDb } from "@/lib/db";
import { ProviderModel, WebhookEventModel } from "@/lib/models";
import { ensureSeedData } from "@/lib/seed";

export async function POST(request: Request) {
  await connectDb();
  await ensureSeedData();

  const body = (await request.json().catch(() => null)) as {
    eventKey?: string;
    reason?: string;
  } | null;

  const eventKey =
    body?.eventKey?.trim() ||
    request.headers.get("x-webhook-event-id") ||
    "quota-reset:global";

  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const existingEvent = await WebhookEventModel.findOne({
        eventKey,
      }).session(session);
      if (existingEvent) {
        return { duplicate: true as const };
      }

      await WebhookEventModel.create(
        [
          {
            eventKey,
            eventType: "quota-reset",
            payload: body ?? {},
          },
        ],
        { session },
      );

      await ProviderModel.updateMany(
        {},
        {
          $set: {
            monthlyQuota: MONTHLY_QUOTA,
            remainingQuota: MONTHLY_QUOTA,
            receivedCount: 0,
          },
        },
        { session },
      );

      return { duplicate: false as const };
    });

    return NextResponse.json(
      {
        message: result.duplicate
          ? "Webhook already processed."
          : "Provider quota reset.",
        duplicate: result.duplicate,
      },
      { status: 200 },
    );
  } finally {
    await session.endSession();
  }
}
