"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { Button } from "@/components/ui/button";

type DashboardData = {
    providers: Array<{
        id: string;
        providerNumber: number;
        name: string;
        serviceTypes: number[];
        monthlyQuota: number;
        remainingQuota: number;
        receivedCount: number;
    }>;
    leads: Array<{
        id: string;
        customerName: string;
        phone: string;
        city: string;
        serviceType: number;
        description: string;
        createdAt: string;
        assignedProviderNumbers: number[];
        assignedProviders: Array<{ name: string; providerNumber: number }>;
    }>;
};

export default function DashboardClient({ initialData }: { initialData: DashboardData }) {
    const [data, setData] = useState(initialData);

    useEffect(() => {
        let mounted = true;

        async function refresh() {
            const response = await fetch("/api/dashboard", { cache: "no-store" });
            if (!response.ok) {
                return;
            }

            const nextData = (await response.json()) as DashboardData;
            if (mounted) {
                setData(nextData);
            }
        }

        refresh();
        const interval = window.setInterval(refresh, 3000);

        return () => {
            mounted = false;
            window.clearInterval(interval);
        };
    }, []);

    return (
        <main className="min-h-screen bg-zinc-50 px-6 py-10 text-zinc-950">
            <div className="mx-auto max-w-6xl space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Provider dashboard</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Live lead distribution</h1>
                    </div>
                    <div className="flex gap-3">
                        <Button asChild variant="outline">
                            <Link href="/">Home</Link>
                        </Button>
                        <Button asChild>
                            <Link href="/request-service">New lead</Link>
                        </Button>
                    </div>
                </div>

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {data.providers.map((provider) => (
                        <article key={provider.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                            <p className="text-sm text-zinc-500">{provider.name}</p>
                            <h2 className="mt-1 text-2xl font-semibold">{provider.receivedCount} received</h2>
                            <div className="mt-3 text-sm text-zinc-600">
                                Remaining quota: <span className="font-medium text-zinc-950">{provider.remainingQuota}</span>
                            </div>
                            <div className="mt-1 text-sm text-zinc-600">Services: {provider.serviceTypes.join(", ")}</div>
                        </article>
                    ))}
                </section>

                <section className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-semibold">Assigned leads</h2>
                    <div className="mt-4 grid gap-4">
                        {data.leads.map((lead) => (
                            <article key={lead.id} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h3 className="font-semibold">{lead.customerName}</h3>
                                        <p className="text-sm text-zinc-600">
                                            {lead.phone} · {lead.city} · Service {lead.serviceType}
                                        </p>
                                    </div>
                                    <p className="text-xs text-zinc-500">{new Date(lead.createdAt).toLocaleString()}</p>
                                </div>
                                <p className="mt-3 text-sm text-zinc-700">{lead.description}</p>
                                <p className="mt-3 text-sm font-medium text-zinc-900">
                                    Assigned to: {lead.assignedProviders.map((provider) => provider.name).join(", ")}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}