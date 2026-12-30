<div align="center">

# 🧭 Take a Break

### Find travel buddies. Travel cheaper together.

A group-travel web app where solo explorers discover destinations,<br/>join small travel groups, and plan the trip together before takeoff.

[![Live Demo](https://img.shields.io/badge/▶_Live_Demo-10b981?style=for-the-badge)](https://take-a-break-three.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js_15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0f172a?logo=tailwindcss&logoColor=38bdf8)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169e1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_6-2d3748?logo=prisma&logoColor=white)

<img src="docs/screenshots/home.png" alt="Take a Break home page" width="900"/>

</div>

> [!IMPORTANT]
> This is a **demo project**. No bookings or payments happen. On the ID verification step, upload a sample image only, **never a real government ID**.

**Jump to:** [Features](#-what-you-can-do) · [How to use](#-how-to-use-it) · [Run locally](#-run-it-locally) · [How it works](#-how-it-works) · [API](#-api-reference) · [Deploy](#-deploy-to-vercel)

---

## ✨ What you can do

| | Feature | What it means for you |
|---|---|---|
| 🌍 | **Explore destinations** | Search and filter by weather, group size, continent and time zone. No account needed. |
| 🎯 | **Match score** | Add your interests and destinations are ranked to suit you. |
| 👥 | **Small cohorts** | Join a group of 3 to 8 travelers with fixed dates and an itinerary. |
| 💬 | **Group chat and polls** | Talk with your group and vote on plans. |
| ❤️ | **Wishlist** | Save destinations and cohorts for later. |
| 🔔 | **Notifications** | Get updates when you join a cohort or submit verification. |
| 🌗 | **Light and dark mode** | Works on desktop and mobile. |

### Explore destinations

<img src="docs/screenshots/explore.png" alt="Destination explorer with filters and match scores" width="900"/>

### Keep track of your groups

<img src="docs/screenshots/my-cohorts.png" alt="My Cohorts page showing a joined group" width="900"/>

---

## 🚀 How to use it

1. **Browse** the [Explore page](https://take-a-break-three.vercel.app/explore) and pick a destination.
2. **Compare cohorts** by dates, price, interests and seats left.
3. **Create a free account** and, if you like, add your interests.
4. **Join a cohort**, then say hello in the group chat.
5. **Manage trips** from **My Cohorts**. You can leave a group at any time.

| Without an account | With an account |
|---|---|
| Browse destinations and cohorts | Join and leave cohorts |
| Read group chats and polls | Send messages, create polls, vote |
| View traveler profiles | Save to wishlist, edit your profile |

> [!NOTE]
> Cohort chats are **publicly readable**, so don't share phone numbers, addresses or other private details there.

---

## 🛠 Run it locally

**You need:** Node.js 20+ and Docker (or your own PostgreSQL 16).

```bash
git clone https://github.com/tufail26/take_a_break.git
cd take_a_break
npm install
cp .env.example .env
```

Open `.env` and set `AUTH_SECRET` to the output of `openssl rand -base64 32`. Then:

```bash
docker compose up -d --wait   # start PostgreSQL
npm run db:generate           # generate the Prisma client
npm run db:push               # create the tables
npm run db:seed               # add sample destinations, cohorts and travelers
npm run dev                   # http://localhost:3000
```

The seed adds 5 destinations, 18 cohorts, 27 sample travelers and one demo login (see `prisma/seed.ts`).

### Environment variables

| Variable | What it does | Needed |
|---|---|---|
| `DATABASE_URL` | Database connection used by the app | Always |
| `DIRECT_URL` | Direct connection for Prisma schema changes (same as above locally) | Always |
| `AUTH_SECRET` | Secures login sessions | Always |
| `AUTH_URL` | App URL, e.g. `http://localhost:3000` | Recommended |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Turns on Google sign-in | Optional |
| `SMTP_USER`, `SMTP_APP_PASSWORD` | Gmail address and App Password for reset emails | Production |
| `SMTP_FROM` | Custom sender name | Optional |
| `NEXT_PUBLIC_APP_URL` | Base URL used in reset links | Optional |
| `BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID` | Private Vercel Blob store for ID uploads | On Vercel |
| `KYC_STORAGE_DIR` | Local upload folder (default `./storage/kyc`) | Optional |

> [!TIP]
> No SMTP set up locally? The password reset link is printed in your terminal.

For Google sign-in, add `http://localhost:3000/api/auth/callback/google` as a redirect URI in Google Cloud Console.

### Useful commands

| Command | Action |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` / `npm run start` | Build and serve for production |
| `npm run typecheck` / `npm run lint` | Check types and code style |
| `npm run db:studio` | Browse the database visually |
| `npm run db:migrate` | Create a migration |

---

## 🧩 How it works

```mermaid
flowchart LR
    B[Browser] --> P[Next.js pages]
    B --> A[API routes]
    P --> Q[Prisma]
    A --> Z[Auth.js + Zod]
    Z --> Q
    Q --> DB[(PostgreSQL)]
    A --> F[(Private file storage)]
    A --> M[Gmail SMTP]
```

| Layer | Tools |
|---|---|
| Frontend | Next.js App Router, React, Tailwind CSS, lucide-react, Sonner |
| Backend | Next.js Route Handlers, Zod validation |
| Auth | Auth.js v5 (email and password, optional Google), bcrypt |
| Data | PostgreSQL, Prisma |
| Files and email | Vercel Blob or local disk, Nodemailer |

**Design decisions worth knowing**

- **No overbooking:** joining a cohort locks its row (`SELECT ... FOR UPDATE`) inside a transaction, so two people can't take the last seat.
- **Safe password reset:** links expire in 30 minutes, work once, and only a hash of the token is stored.
- **Private uploads:** ID files are never served from `public/`, and only their owner can fetch them.
- **Simple chat:** messages refresh every 5 seconds while the tab is visible. No WebSocket server needed.

### Project structure

```text
take_a_break/
├── prisma/            # Database schema and seed data
├── public/images/     # Photos and icons
└── src/
    ├── app/           # Pages and API routes (app/api)
    ├── components/    # UI components
    ├── lib/           # Auth, database, validation, mail, storage
    └── types/         # TypeScript type extensions
```

### Data model

```mermaid
erDiagram
    Destination ||--o{ Cohort : has
    Cohort ||--o{ CohortItineraryDay : plans
    Cohort ||--o{ CohortMember : includes
    User ||--o{ CohortMember : joins
    Cohort ||--o{ ChatMessage : contains
    Cohort ||--o{ Poll : contains
    Poll ||--o{ PollOption : offers
    PollOption ||--o{ PollVote : receives
    User ||--o{ WishlistItem : saves
    User ||--o{ Notification : receives
    User ||--o{ KycSubmission : submits
    User ||--o{ PasswordResetToken : requests
```

---

## 📡 API reference

Sessions use an HTTP-only cookie. 🌐 public · 🔒 signed in · 👥 cohort member

<details>
<summary><b>Show all endpoints</b></summary>

| Method | Endpoint | Access | Purpose |
|---|---|:---:|---|
| POST | `/api/auth/register` | 🌐 | Create an account |
| GET, POST | `/api/auth/[...nextauth]` | 🌐 | Sign in, sign out, session |
| POST | `/api/auth/forgot-password` | 🌐 | Email a reset link |
| GET, POST | `/api/auth/reset-password` | 🌐 | Check a token, set a new password |
| GET | `/api/destinations` | 🌐 | Search and filter destinations |
| GET | `/api/destinations/[slug]` | 🌐 | Destination and its cohorts |
| GET | `/api/cohorts/[id]` | 🌐 | Cohort details |
| POST | `/api/cohorts/[id]/join` | 🔒 | Join a cohort |
| POST | `/api/cohorts/[id]/leave` | 🔒 | Leave a cohort |
| GET | `/api/cohorts/[id]/messages` | 🌐 | Read chat |
| POST | `/api/cohorts/[id]/messages` | 👥 | Send a message |
| GET | `/api/cohorts/[id]/polls` | 🌐 | Read polls |
| POST | `/api/cohorts/[id]/polls` | 👥 | Create a poll |
| POST | `/api/cohorts/[id]/polls/[pollId]/vote` | 👥 | Vote |
| GET | `/api/my-cohorts` | 🔒 | Your cohorts |
| GET | `/api/wishlist` | 🔒 | Your saved items |
| POST | `/api/wishlist/toggle` | 🔒 | Save or remove an item |
| GET, PATCH | `/api/profile` | 🔒 | View or edit your profile |
| GET | `/api/users/[id]` | 🌐 | Public traveler profile |
| GET | `/api/notifications` | 🌐 | Your notifications (empty if signed out) |
| PATCH | `/api/notifications` | 🔒 | Mark all as read |
| POST | `/api/onboarding/profile` | 🔒 | Legal name and 18+ check |
| POST | `/api/onboarding/interests` | 🔒 | Save interests |
| GET, POST | `/api/onboarding/kyc` | 🔒 | Verification status and upload |
| GET | `/api/onboarding/kyc/[submissionId]/file` | 🔒 owner | Download your own file |

</details>

---

## ☁ Deploy to Vercel

1. Import the repository into Vercel.
2. Create a hosted PostgreSQL database and set `DATABASE_URL` and `DIRECT_URL`.
3. Add `AUTH_SECRET`, `AUTH_URL` (your live URL) and the SMTP variables.
4. Connect a **private** Vercel Blob store (required for ID uploads, max 2 MB per file).
5. From your machine, with `.env` pointing at the hosted database, run `npm run db:push` (and `npm run db:seed` for sample data).
6. Deploy.

> [!WARNING]
> The seed creates a demo account whose password is visible in this repository. Delete or change it on any public database.

---

## 🚧 Current limitations

- No booking or payment system.
- ID verification stays **Pending**: there is no review panel, OCR or face matching.
- No rate limiting, email verification or automated tests yet.
- Upload type checks trust the browser-reported file type.
- Terms and Privacy pages are drafts.

## 🗺 Roadmap ideas

- [ ] Restrict chat reading to cohort members
- [ ] Rate limiting and email verification
- [ ] Admin review panel for verification
- [ ] Real-time chat
- [ ] Automated tests and CI
- [ ] Split payments and booking

## 🤝 Contributing

1. Fork the repo and create a branch.
2. Make your change.
3. Run `npm run typecheck`, `npm run lint` and `npm run build`.
4. Open a pull request, with screenshots for UI changes.

## 📄 License

No license file has been added yet, so all rights are reserved by the author.

---

<div align="center">

Made by [**tufail26**](https://github.com/tufail26) · If you like the project, give it a ⭐

</div>