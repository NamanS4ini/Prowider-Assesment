"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";

import Link from "next/link";

import { Button } from "@/components/ui/button";

const serviceOptions = [
    { value: 1, label: "Service 1" },
    { value: 2, label: "Service 2" },
    { value: 3, label: "Service 3" },
];

export default function RequestServicePage() {
    const [form, setForm] = useState({
        customerName: "",
        phone: "",
        city: "",
        serviceType: 1,
        description: "",
    });
    const [status, setStatus] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const canSubmit = useMemo(
        () =>
            form.customerName.trim().length > 0 &&
            form.phone.trim().length > 0 &&
            form.city.trim().length > 0 &&
            form.description.trim().length > 0,
        [form]
    );

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setStatus(null);

        const response = await fetch("/api/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
        });

        const data = (await response.json()) as { message?: string };
        setStatus(data.message ?? (response.ok ? "Submitted." : "Something went wrong."));
        setLoading(false);

        if (response.ok) {
            setForm({ customerName: "", phone: "", city: "", serviceType: 1, description: "" });
        }
    }

    return (
        <main className="min-h-screen bg-zinc-50 px-6 py-10 text-zinc-950">
            <div className="mx-auto max-w-3xl space-y-8 rounded-[2rem] border border-zinc-200 bg-white p-8 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Customer form</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Request a service</h1>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/">Home</Link>
                    </Button>
                </div>

                <form className="grid gap-4" onSubmit={handleSubmit}>
                    <label className="grid gap-2 text-sm font-medium">
                        Name
                        <input
                            className="h-11 rounded-xl border border-zinc-300 px-4 outline-none focus:border-zinc-950"
                            value={form.customerName}
                            onChange={(event) => setForm((current) => ({ ...current, customerName: event.target.value }))}
                        />
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                        Phone Number
                        <input
                            className="h-11 rounded-xl border border-zinc-300 px-4 outline-none focus:border-zinc-950"
                            value={form.phone}
                            onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                        />
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                        City
                        <input
                            className="h-11 rounded-xl border border-zinc-300 px-4 outline-none focus:border-zinc-950"
                            value={form.city}
                            onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))}
                        />
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                        Service Type
                        <select
                            className="h-11 rounded-xl border border-zinc-300 px-4 outline-none focus:border-zinc-950"
                            value={form.serviceType}
                            onChange={(event) => setForm((current) => ({ ...current, serviceType: Number(event.target.value) }))}
                        >
                            {serviceOptions.map((service) => (
                                <option key={service.value} value={service.value}>
                                    {service.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                        Description
                        <textarea
                            className="min-h-32 rounded-xl border border-zinc-300 px-4 py-3 outline-none focus:border-zinc-950"
                            value={form.description}
                            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                        />
                    </label>

                    <Button disabled={!canSubmit || loading} className="h-11 rounded-xl">
                        {loading ? "Submitting..." : "Submit lead"}
                    </Button>
                </form>

                {status ? <p className="rounded-xl bg-zinc-50 px-4 py-3 text-sm text-zinc-700">{status}</p> : null}
            </div>
        </main>
    );
}