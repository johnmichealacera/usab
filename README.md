# USAB

Socorro circular-recovery app. Website copy is Bisaya. Code, routes, and database fields stay English.

Use **pnpm** only.

## Setup

```bash
pnpm install
cp .env.example .env
```

Fill `.env`:

- `DATABASE_URL` — Neon pooled URL, used by the app
- `DIRECT_URL` — Neon direct URL, used by Prisma CLI and seed
- `NEXTAUTH_URL` — `http://localhost:3000` in local development
- `NEXTAUTH_SECRET` — `openssl rand -base64 32`

Then generate the client, apply migrations, and seed:

```bash
pnpm run db:generate
pnpm run db:migrate --name init
pnpm run db:seed
```

`db:migrate` is for local schema changes. After the first migration already exists, later runs can use a new `--name`. Do not use `db:deploy` for local first-time setup.

Start the app:

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Seed

`pnpm run db:seed` runs `prisma/seed.ts`.

The seed is idempotent. You can run it more than once. It upserts demo rows instead of duplicating them.

It writes:

- 6 users: Juan, household member, student, partner, coordinator, admin
- 44 Uswag journey days, including Day 13 `Lainlaina og sakto`
- Juan at Day 13 with 12 qualifying days and a 12-day streak
- resin catalog
- Smart Usabin #001 with `PET #1`, `PETE #1`, and `Flexible Plastic Film`
- sample Merkado batches and partner requests
- Bunga milestones and vouchers
- Duyog paths and Pagpukaw pulse posts
- member notifications, including a streak update and a cleanup invite stored as Bisaya rows
- pilot settings

Passwords are hashed with bcryptjs cost 12.

### Demo accounts

All seeded users share this password: `usab1234`

| Email | Role |
| --- | --- |
| `juan@usab.local` | MEMBER |
| `panimalay@usab.local` | MEMBER |
| `estudyante@usab.local` | MEMBER |
| `partner@usab.local` | PARTNER |
| `coordinator@usab.local` | COORDINATOR |
| `admin@usab.local` | ADMIN |

These accounts are for local demo only. Do not use them in production.

### Seed checks

After `pnpm run db:seed`, the script fails if any of these are missing:

- at least 6 users
- 44 journey days
- Day 13 title `Lainlaina og sakto`
- Juan progress at Day 13 with 12 qualifying days
- Smart Usabin #001 accepted materials `PET #1`, `PETE #1`, `Flexible Plastic Film`

## Database scripts

| Script | Command |
| --- | --- |
| Validate schema | `pnpm run db:validate` |
| Generate client | `pnpm run db:generate` |
| Local migrate | `pnpm run db:migrate --name <name>` |
| Migration status | `pnpm run db:status` |
| Seed | `pnpm run db:seed` |
| Apply existing migrations in production | `pnpm run db:deploy` |

Prisma config lives in `prisma7.config.ts`. Client output is `generated/prisma`.

## Landing

USAB-9 adds the public `/` landing. Copy is Bisaya. The page opens with a stacked pitch hero, a live pilot strip, module stages, and impact numbers from the database.

## Auth screens

USAB-8 adds `/sign-in`, `/sign-up`, and role guards.

- Guests who open `/home`, `/partner`, or `/admin` go to `/sign-in`
- `MEMBER` uses `/home`
- `PARTNER` uses `/partner`
- `COORDINATOR` and `ADMIN` use `/admin`

## Shells

USAB-10 adds signed-in navigation.

- Member phone nav uses Dugang in the top bar, same as admin, and lists every module
- Partner phone nav uses Dugang in the top bar and lists only partner tools
- Coordinator and admin shells show pending queue counts from the database

## Member home

USAB-12 fills `/home`.

- Greeting, streak, Bunga, and unread counts come from the signed-in member
- Day 13 `Lainlaina og sakto` is the demo challenge for Juan
- Qualifying days, progress percent, and this week's counts are query results

## Uploads

USAB-17 adds one signed-in upload path at `/api/upload`.

- JPG, PNG, and WEBP are accepted
- Other files are rejected
- Cloudinary stores the file when the env keys are set
- Missing Cloudinary keys save to `public/uploads`
- Under-18 members with pending consent cannot upload
- A guest upload returns 401
- Upload errors and helper text are Bisaya

## Uswag

USAB-13 fills `/uswag`.

- Days 1-44 show completed, current, and locked
- Only the current day accepts a photo and optional note
- A pending or approved day cannot be submitted again
- Freeze count is shown and is not for sale
- A missed Manila day uses a freeze or resets the streak on the next visit

## Bunga

USAB-15 fills `/bunga`.

- Balance is the Bunga ledger sum
- Milestone progress uses qualifying days
- Members can redeem a voucher when balance and stock allow
- Redeem holds Bunga and stock in one transaction and leaves the claim pending
- The member sees the claim as waiting until pickup
- Bunga is not cash. Vouchers are collected offline
- The same member may hold more than one pending claim if balance and stock allow

## Coordinator Bunga

USAB-16 fills `/admin/bunga`.

- Coordinators see pending voucher claims
- Gihatag marks the claim fulfilled after the offline handoff
- Kanselahon returns Bunga and stock in one transaction
- Coordinators can create and edit voucher name, cost, and stock
- A manual Bunga adjustment needs a chosen member and a reason
- The member list excludes coordinators, and the API rejects a non-member target
- A member calling the review API gets 403

## Coordinator Uswag

USAB-14 fills `/admin/uswag`.

- Coordinators see pending day photos
- Approve adds a qualifying day, Bunga, streak, unlocks the next day, and notifies the member
- Reject awards nothing, keeps the day open, and sends feedback
- A coordinator may grant a freeze up to the plan limit
- Reviewed photos stay in a paginated history
- A member calling the approve API gets 403

## Profile and Pagpukaw

USAB-11 fills `/profile` and `/pagpukaw`.

- Profile shows name, affiliation, avatar, consent, and sign out
- Pagpukaw loads personal notifications and pulse posts from the database
- Pulse hides a member name when consent is pending or the member opted out

## Auth API

USAB-7 adds credentials sign-in and member registration.

- NextAuth: `/api/auth/*`
- Register: `POST /api/register`

Register body:

```json
{
  "name": "Ana",
  "email": "ana@example.com",
  "password": "password12",
  "affiliationType": "HOUSEHOLD",
  "orgLabel": "Purok 2",
  "birthDate": "2012-06-15",
  "consentStatus": "GRANTED"
}
```

`affiliationType` for register is `HOUSEHOLD`, `SCHOOL`, or `BARANGAY`. `birthDate` is `YYYY-MM-DD`. Members under 18 on that date must send `consentStatus` as `PENDING` or `GRANTED`.
