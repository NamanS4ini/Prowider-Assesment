This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:
bun dev

# Prowider Mini Lead Distribution System

Next.js app for a lead capture and provider allocation assignment.

## Setup

1.  Create a MongoDB database and set `MONGODB_URI` in your environment.
2.  Optionally set `MONGODB_DB` if you want a custom database name.
3.  Run the app with `npm run dev`.

## Routes

- `/` - landing page
- `/request-service` - public lead submission form
- `/dashboard` - live provider dashboard
- `/test-tools` - webhook and concurrency test panel

## Behavior

- Leads are persisted in MongoDB.
- Duplicate leads for the same phone number and service are rejected at the database level.
- Provider allocation is deterministic and quota-aware.
- Dashboard data refreshes automatically by polling the API.
- Quota reset is idempotent through the webhook route.

## Validation

- `npm run lint`
- `npm run build`

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
