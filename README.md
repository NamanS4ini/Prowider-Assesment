This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## About this app

This application demonstrates a lead-capture and provider-assignment system with the following behavior:

- Accepts incoming leads via a request form or webhook and saves them to the database.
- Performs database-enforced duplicate checks to avoid assigning the same lead twice.
- Allocates leads to providers using a deterministic round-robin algorithm for fair distribution.
- Tracks provider monthly quota and enforces limits when assigning leads.
- Exposes a dashboard that polls for live provider counts, remaining quotas, and assigned leads.
- Provides test tools and webhooks to reset quota, replay events, and stress-test concurrency.

## Quick start

Run the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Where to look

- Main UI: `app/page.tsx` — landing page and navigation.
- Request flow: `app/request-service` — lead submission flow.
- Dashboard: `app/dashboard` and `lib/dashboard.ts` — live counts and UI.
- API routes: `app/api/*` — webhook handlers, quota reset, and lead allocation logic.
- Core logic: `lib/allocator.ts`, `lib/business.ts`, and `lib/db.ts`.

For more about Next.js and deploying, see the official docs: https://nextjs.org/docs
