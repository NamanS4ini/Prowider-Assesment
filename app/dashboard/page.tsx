import DashboardClient from "./dashboard-client";

import { getDashboardSnapshot } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const snapshot = await getDashboardSnapshot();
  return <DashboardClient initialData={snapshot} />;
}