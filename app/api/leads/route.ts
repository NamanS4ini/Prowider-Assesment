import { NextResponse } from "next/server";

import { createLeadAndAssignProviders } from "@/lib/allocator";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    customerName?: string;
    phone?: string;
    city?: string;
    serviceType?: number;
    description?: string;
  } | null;

  if (!body) {
    return NextResponse.json(
      { message: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const customerName = body.customerName?.trim();
  const phone = body.phone?.trim();
  const city = body.city?.trim();
  const description = body.description?.trim();

  if (!customerName || !phone || !city || !description) {
    return NextResponse.json(
      { message: "All fields are required." },
      { status: 400 },
    );
  }

  const result = await createLeadAndAssignProviders({
    customerName,
    phone,
    city,
    serviceType: Number(body.serviceType),
    description,
  });

  if (!result.ok) {
    return NextResponse.json(
      { message: result.message },
      { status: result.status },
    );
  }

  return NextResponse.json({
    message: "Lead created successfully.",
    leadId: result.leadId,
  });
}
