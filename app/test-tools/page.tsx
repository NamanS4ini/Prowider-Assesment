"use client";

import { useState } from "react";

import Link from "next/link";

import { Button } from "@/components/ui/button";

type LogEntry = { title: string; detail: string };

const leadPayloads = Array.from({ length: 10 }, (_, index) => ({
    customerName: `Bulk Lead ${index + 1}`,
    phone: `99999999${String(index).padStart(2, "0")}`,
    city: "Test City",
    serviceType: (index % 3) + 1,
    description: "Generated from test tools.",
}));

export default function TestToolsPage() {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [busy, setBusy] = useState(false);

    function pushLog(title: string, detail: string) {
        setLogs((current) => [{ title, detail }, ...current].slice(0, 10));
    }

    async function resetQuota() {
        setBusy(true);
        const response = await fetch("/api/webhooks/quota-reset", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-webhook-event-id": `quota-reset:${Date.now()}` },
            body: JSON.stringify({ reason: "manual test reset" }),
        });
        const data = (await response.json()) as { message?: string; duplicate?: boolean };
        pushLog("Quota reset", `${data.message ?? "Completed"}${data.duplicate ? " (duplicate)" : ""}`);
        setBusy(false);
    }

    async function replayWebhook() {
        setBusy(true);
        const eventKey = "quota-reset:test-idempotent";
        const results = await Promise.all(
            [1, 2, 3].map(() =>
                fetch("/api/webhooks/quota-reset", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "x-webhook-event-id": eventKey },
                    body: JSON.stringify({ reason: "idempotency test" }),
                }).then(async (response) => response.json() as Promise<{ message?: string; duplicate?: boolean }>)
            )
        );
        pushLog(
            "Webhook replay",
            results.map((result) => `${result.message}${result.duplicate ? " (duplicate)" : ""}`).join(" | ")
        );
        setBusy(false);
    }

    async function generateLeads() {
        setBusy(true);
        const results = await Promise.all(
            leadPayloads.map((payload) =>
                fetch("/api/leads", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }).then(async (response) => ({ ok: response.ok, body: await response.json().catch(() => ({})) }))
            )
        );

        const successCount = results.filter((result) => result.ok).length;
        pushLog("Bulk leads", `${successCount}/10 submitted successfully.`);
        setBusy(false);
    }

    return (
        <main className="min-h-screen bg-zinc-50 px-6 py-10 text-zinc-950">
            <div className="mx-auto max-w-4xl space-y-8 rounded-[2rem] border border-zinc-200 bg-white p-8 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Testing panel</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Webhook and concurrency tools</h1>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/">Home</Link>
                    </Button>
                </div>

                <div className="flex flex-wrap gap-3">
                    <Button onClick={resetQuota} disabled={busy}>
                        Reset provider quota
                    </Button>
                    <Button onClick={replayWebhook} disabled={busy} variant="secondary">
                        Call webhook multiple times
                    </Button>
                    <Button onClick={generateLeads} disabled={busy} variant="outline">
                        Generate 10 leads instantly
                    </Button>
                </div>

                <section className="space-y-3">
                    <h2 className="text-lg font-semibold">Activity log</h2>
                    <div className="grid gap-3">
                        {logs.length === 0 ? (
                            <p className="text-sm text-zinc-600">Run an action to see the result here.</p>
                        ) : (
                            logs.map((log, index) => (
                                <article key={`${log.title}-${index}`} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                                    <p className="font-medium">{log.title}</p>
                                    <p className="mt-1 text-sm text-zinc-600">{log.detail}</p>
                                </article>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}