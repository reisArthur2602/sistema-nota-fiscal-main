# NotaFácil

> Internal invoice management platform for healthcare providers. Receptionists create invoice requests, issuers process and send them to patients via email.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=flat-square&logo=prisma&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-000000?style=flat-square)
![React Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?style=flat-square&logo=reactquery&logoColor=white)

---

## Roles

| Role | Access |
|---|---|
| `RECEPTION` | Create invoice requests by searching patient records |
| `ISSUER` | Process the invoice queue and send invoices to patients |
| `SUPER_ADMIN` | Full access — manage team, all requests, and settings |

## Invoice lifecycle

```
PENDING → ISSUED → SENT_TO_PATIENT
```

1. **Reception** searches for a patient record by ID (external API)
2. **Reception** confirms the data and submits the request
3. **Issuer** processes it in the external system and pastes the invoice link
4. **System** sends the invoice link to the patient by email and marks it as sent

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Components) |
| Language | TypeScript 5 |
| Database | PostgreSQL + Prisma 7 |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Forms | React Hook Form + Zod |
| Data fetching | TanStack Query + TanStack Table |
| Auth | JWT (HTTP-only cookie, 8h expiry) |
| Email | Nodemailer |
| Process manager | PM2 (fork mode, 1 instance) |

---

## Setup

### Prerequisites

- Node.js 20+
- PostgreSQL running locally or remotely
- PM2 for production: `npm install -g pm2`

### Environment variables

Copy `.env.example` to `.env` and fill in the values:

```env
# PostgreSQL
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public"

# JWT
JWT_SECRET="your-long-random-secret"

# External API for patient record lookup
EXTERNAL_API="https://your-external-api.com/registros"

# Seed credentials
SEED_ADMIN_EMAIL="admin"
SEED_ADMIN_PASSWORD="admin123"

# SMTP (Nodemailer)
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="noreply@example.com"
SMTP_PASS="your-smtp-password"
SMTP_FROM_NAME="NotaFácil"
SMTP_FROM_EMAIL="noreply@example.com"

# Public URL (metadata, sitemap, OG tags)
NEXT_PUBLIC_URL="https://yourdomain.com"
```

Environment variables are validated at startup via `src/env.ts` (Zod schema). The app will throw a descriptive error if any required variable is missing or malformed.

### Development

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### Production

```bash
npm install
npm run build
npx prisma migrate deploy
npx prisma db seed
npm run pm2:start
```

---

## Seed accounts

After running `npx prisma db seed`, the following accounts are created:

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | Super Admin |
| `recepcao` | `recep123` | Reception |
| `leandro.monteiro` | `leandro123` | Super Admin |
| `claudia.nascimento` | `claudia123` | Issuer |
| `galeao` | `galeao123` | Reception |
| `master` | `master123` | Reception |
| `lifecare` | `lifecare123` | Reception |
| `roma` | `roma123` | Reception |

> Change all passwords after the first login in production.

---

## PM2 commands

```bash
npm run pm2:start    # Start the app
npm run pm2:restart  # Hard restart
npm run pm2:reload   # Zero-downtime reload
```

The app runs on port **8002** by default (configurable via `PORT` in `ecosystem.config.js`).

---

## Project structure

```
src/
├── app/
│   ├── (public)/login/          # Login page + server action
│   └── (protected)/
│       ├── emissor/             # Invoice queue (ISSUER + SUPER_ADMIN)
│       ├── solicitacao/         # Request creation (RECEPTION + SUPER_ADMIN)
│       └── equipe/              # Team management (SUPER_ADMIN)
├── components/ui/               # shadcn/ui base components
├── http/                        # External API calls
├── integrations/                # TanStack Query provider
├── lib/                         # Prisma client, Nodemailer transporter
├── utils/                       # Auth helpers, session, permissions
└── env.ts                       # Zod-validated environment variables
prisma/
├── schema.prisma                # Database schema
├── seed.ts                      # Seed script
└── migrations/                  # Migration history
```

## Database

Generated Prisma client outputs to `src/app/generated/prisma/`.

```bash
npx prisma migrate deploy   # Apply migrations in production
npx prisma studio           # Open Prisma Studio (GUI)
```
