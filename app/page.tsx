import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(244,114,182,0.14),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.16),_transparent_28%),linear-gradient(180deg,_#fbfbfc_0%,_#f4f6fb_100%)] px-6 py-10 text-zinc-950">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl flex-col justify-between gap-10 rounded-[2rem] border border-zinc-200/70 bg-white/80 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur sm:p-12">
        <section className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-zinc-600">
              Assignment workspace
            </div>
            <div className="space-y-4">
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Lead capture, fair provider distribution, and live quota control.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg">
                Built for correctness first: database-backed duplicate checks,
                deterministic round-robin allocation, idempotent webhook resets,
                and a dashboard that refreshes automatically.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-11 rounded-full px-5">
                <Link href="/request-service">Request service</Link>
              </Button>
              <Button asChild variant="outline" className="h-11 rounded-full px-5">
                <Link href="/dashboard">Open dashboard</Link>
              </Button>
              <Button asChild variant="secondary" className="h-11 rounded-full px-5">
                <Link href="/test-tools">Test tools</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 rounded-[1.75rem] border border-zinc-200 bg-zinc-50 p-5">
            {[
              ["3", "providers per lead"],
              ["10", "monthly quota per provider"],
              ["1", "database-enforced duplicate rule"],
              ["Live", "polling dashboard updates"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-zinc-200 bg-white px-4 py-5 shadow-sm"
              >
                <div className="text-3xl font-semibold tracking-tight">{value}</div>
                <div className="mt-1 text-sm text-zinc-600">{label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            ["Request service", "Submits a lead, saves it, and triggers allocation automatically."],
            ["Dashboard", "Shows real provider counts, remaining quota, and assigned leads."],
            ["Test tools", "Resets quota through webhook, replays events, and stress-tests concurrency."],
          ].map(([title, body]) => (
            <article key={title} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{body}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
