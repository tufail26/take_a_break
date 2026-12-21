# Take a Break

**Take a Break** is a full-stack group-travel web application that helps solo travelers discover destinations, join small interest-aligned travel cohorts, coordinate trips through group chat and polls, and save trips to a personal wishlist.

> Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **PostgreSQL 16**, **Prisma 6**, and **Auth.js v5 (`next-auth`)**.

---

## Table of Contents

1. [Project Title and Introduction](#1-project-title-and-introduction)
2. [Project Overview](#2-project-overview)
3. [Problem Statement](#3-problem-statement)
4. [Key Features](#4-key-features)
5. [Application Screenshots](#5-application-screenshots)
6. [Technology Stack](#6-technology-stack)
7. [Project Architecture](#7-project-architecture)
8. [Project Directory Structure](#8-project-directory-structure)
9. [How Take a Break Works](#9-how-take-a-break-works)
10. [Authentication System](#10-authentication-system)
11. [Identity and ID Verification System](#11-identity-and-id-verification-system)
12. [Complete User Journey](#12-complete-user-journey)
13. [API Documentation](#13-api-documentation)
14. [Database and Data Management](#14-database-and-data-management)
15. [Installation and Setup](#15-installation-and-setup)
16. [Environment Variables](#16-environment-variables)
17. [Running the Application](#17-running-the-application)
18. [Testing](#18-testing)
19. [Security and Privacy](#19-security-and-privacy)
20. [Known Limitations](#20-known-limitations)
21. [Future Improvements](#21-future-improvements)
22. [Contributing](#22-contributing)
23. [License](#23-license)

---

## 1. Project Title and Introduction

**Take a Break** (*"Find travel buddies. Travel cheaper together."*) connects travelers into curated, capacity-bounded **cohorts** (3 to 8 travelers per group) organized around destinations, travel dates, and shared interests.

Unlike closed travel platforms that hide catalog data behind a sign-up wall, Take a Break allows **public browsing** of the landing page, destinations, cohorts, cohort group-chat history, and privacy-safe traveler profiles. Creating an account unlocks joining/leaving cohorts, wishlists, onboarding, private identity document submission, notifications, poll creation/voting, and posting messages in cohort chats.

This repository contains the Next.js full-stack web application for **Take a Break**.

---

## 2. Project Overview

Take a Break combines a relational PostgreSQL data model, server-rendered Next.js pages, REST-style Next.js Route Handlers, Auth.js session management, and a responsive Tailwind CSS UI with light and night modes.

| Area | Current Implementation Status | Source Location |
| --- | --- | --- |
| Public Landing & Carousel | Implemented | `src/app/page.tsx`, `src/components/hero-carousel.tsx` |
| Destination Discovery & Multi-Facet Filters | Implemented | `src/app/explore/page.tsx`, `src/components/explore-client.tsx`, `src/lib/queries.ts` |
| Destination Cohorts Listing | Implemented | `src/app/destinations/[slug]/page.tsx` |
| Cohort Details & Atomic Join/Leave | Implemented (PostgreSQL row lock) | `src/app/cohorts/[id]/page.tsx`, `src/components/cohort-join-card.tsx`, `src/app/api/cohorts/[id]/join/route.ts` |
| Cohort Group Chat & Trip Polls | Implemented (5s HTTP polling, no WebSockets) | `src/app/cohorts/[id]/chat/page.tsx`, `src/components/cohort-chat-client.tsx` |
| Public Traveler Profiles | Implemented (privacy-filtered fields) | `src/app/users/[id]/page.tsx`, `src/app/api/users/[id]/route.ts` |
| Joined Cohorts Manager & Leave Modal | Implemented | `src/app/my-cohorts/page.tsx`, `src/app/api/my-cohorts/route.ts` |
| Wishlist (Destinations & Cohorts) | Implemented | `src/app/wishlist/page.tsx`, `src/components/wishlist-button.tsx`, `src/app/api/wishlist/**` |
| In-App Notifications Dropdown | Implemented | `src/components/navbar.tsx`, `src/app/api/notifications/route.ts` |
| Profile & Account Settings | Implemented | `src/app/profile/page.tsx`, `src/app/settings/page.tsx`, `src/app/api/profile/route.ts` |
| Email/Password Auth & Registration | Implemented (Auth.js v5 JWT + bcrypt) | `src/lib/auth.ts`, `src/app/api/auth/register/route.ts`, `src/components/auth-form.tsx` |
| Google OAuth Sign-In | Implemented (opt-in via env vars) | `src/lib/auth.ts`, `src/app/login/page.tsx`, `src/app/signup/page.tsx` |
| Password Reset / Forgot Password | Placeholder UI only (no token/email delivery) | `src/app/forgot-password/page.tsx` |
| Onboarding Step 1: Legal Details & 18+ Gate | Implemented (server + client validation) | `src/app/onboarding/page.tsx`, `src/app/api/onboarding/profile/route.ts` |
| Onboarding Step 2: ID & Selfie Submission | Partially implemented (private local storage, no OCR/face match/admin review UI) | `src/app/onboarding/verification/page.tsx`, `src/app/api/onboarding/kyc/**` |
| Onboarding Step 3: Travel Interests | Implemented (feeds match score formula) | `src/app/onboarding/interests/page.tsx`, `src/app/api/onboarding/interests/route.ts` |
| Light / Night Mode | Implemented (`localStorage` + OS fallback) | `src/components/theme-provider.tsx`, `src/components/theme-toggle.tsx` |
| Booking, Checkout & Payments | Not implemented | Mentioned only in copy/terms |
| Admin Moderation / KYC Review Panel | Not implemented | Status transitions require DB update |
| Legal Pages (Terms & Privacy) | Draft templates | `src/app/terms/page.tsx`, `src/app/privacy/page.tsx` |

---

## 3. Problem Statement

Solo travelers face four recurring barriers when planning trips:

1. **High solo costs** — Private accommodations, airport transfers, and guided excursions cost significantly more for a single traveler than when split across a small group.
2. **Hard-to-vet companions** — Informal social-media travel groups lack structured trip dates, capacity caps, interest tagging, and basic identity verification workflows.
3. **Fragmented pre-trip planning** — Finding companions, comparing itineraries, discussing logistics, and voting on activities usually sprawl across separate apps and threads.
4. **Forced sign-up walls** — Many group-travel platforms hide destinations and sample trips behind login screens, making it hard to evaluate trips before committing.

Take a Break addresses these problems by combining open destination discovery, interest-weighted destination match scores, capacity-locked small cohorts, built-in chat and polls, wishlists, and an optional onboarding workflow with private ID/selfie document submission.

---

## 4. Key Features

### Public Discovery & Planning
- **Landing Page (`/`)**: Hero section with value propositions, accessible 3-slide carousel (`HeroCarousel` with arrow buttons, keyboard Left/Right navigation, pagination dots, and pause-on-hover auto-advance), and top 3 featured destinations queried from PostgreSQL (with a static fallback array in `src/app/page.tsx` if PostgreSQL is unreachable).
- **Destination Explorer (`/explore`)**: Live debounced search (`220ms`), URL query-parameter synchronization (`q`, `weather`, `maxGroup`, `continent`, `timeZone`, `sort`), sticky desktop filter sidebar, mobile slide-over filter drawer, active filter chips, sorting (`match`, `price-asc`, `price-desc`, `group-asc`), and wishlist bookmarking.
- **Personalized Match Score (`computeMatchScore` in `src/lib/utils.ts`)**: Starts from each destination's `baseMatchScore` when signed out. For signed-in users with saved interests, computes `baseMatchScore - 8 + overlap * 7` (case-insensitive substring overlap between destination `tags` and `User.interests`), clamped between `55` and `99`.
- **Destination Cohorts Page (`/destinations/[slug]`)**: Breadcrumbs, destination hero banner, destination wishlist toggle, and cohort cards showing travel date range, tags, live fill bar (`memberCount / capacity`), dynamic countdown (`daysLeft` computed from `signupCutoff`), `Joined` badge, and cohort wishlist toggle.
- **Cohort Detail Page (`/cohorts/[id]`)**: Two-column desktop layout with hero photo, description, member cards (with `HOST` badge linking to `/users/[id]`), shared interests, day-by-day sample itinerary, included group perks, and a sticky `CohortJoinCard` containing price per traveler, offer banner, share-link button (`navigator.clipboard`), wishlist button, atomic Join/Leave button, and Group Chat link.
- **Public Traveler Profiles (`/users/[id]`)**: Displays display name, avatar/initials, `Verified traveler` badge (only when `kycStatus === "VERIFIED"`), city/country, join year, bio, interests, and joined cohorts. Private fields (`email`, `phone`, `dob`, legal name, password hash, and KYC records) are never queried or returned.

### Authenticated Social & Personal Features
- **Atomic Cohort Join & Leave**: `POST /api/cohorts/[id]/join` runs inside `prisma.$transaction` with a PostgreSQL row-level lock (`SELECT id FROM "Cohort" WHERE id = $1 FOR UPDATE`) to prevent concurrent overbooking and duplicate memberships. Joining creates a `Notification` linking to the cohort chat.
- **My Cohorts (`/my-cohorts`)**: Lists all cohorts the signed-in user has joined, showing role (`HOST` / `MEMBER`), fill count, days remaining, links to Insights and Chat, and a confirmation modal (`role="dialog"`) before leaving.
- **Cohort Group Chat & Trip Polls (`/cohorts/[id]/chat`)**: Displays up to 150 messages and all cohort polls (auto-refreshing every 5 seconds via `setInterval`). Reading is public; sending messages, creating polls (2–6 options server-side; UI allows up to 5), and voting require both authentication and active cohort membership. Voting uses `PollVote` upsert so users can switch their vote cleanly.
- **Wishlist (`/wishlist`)**: Supports saving and unsaving both `DESTINATION` and `COHORT` records through a unified `WishlistItem` table and reusable `WishlistButton` component.
- **In-App Notifications**: Bell icon dropdown in `Navbar` displaying the 20 latest notifications for the signed-in user, unread indicator dot, and a `Mark all read` action (`PATCH /api/notifications`).
- **Profile & Account Settings (`/profile`, `/settings`)**: Displays account summary, KYC status badge (`Verified`, `Verification Pending`, `Verification Needed`, or `Unverified`), cohort/wishlist counts, and navigation rows. `/settings` lets users edit display name, private phone, home city, country, bio (max 320 chars), and travel interests (calls `useSession().update()` after saving so session interests refresh).

### UX, Accessibility & Theming
- **Light & Night Mode**: Tailwind `darkMode: "class"` backed by `ThemeProvider` (`localStorage` key `take-a-break-theme`, falling back to `prefers-color-scheme: dark` and listening for OS theme changes when unset). An inline script in `src/app/layout.tsx` sets `class="dark"` before first paint to prevent light-mode flash. Sonner toasts follow the active theme.
- **Responsive Navigation**: Sticky desktop top bar with account dropdown, paired with a fixed 4-item mobile bottom navigation bar (`Explore`, `My Cohorts`, `Wishlist`, `Profile`).
- **Local Typography**: Six `Rubik` font weights (`300`–`800`) bundled locally in `src/fonts/` via `next/font/local` so builds require no external font network access.
- **Toast Notifications & Error Boundaries**: Global `Toaster` (Sonner) for feedback, inline form error alerts (`role="alert"`), and custom `src/app/not-found.tsx` for missing routes.

---

## 5. Application Screenshots

Static image assets used by the application are stored in `public/images/` (carousel slides, destination banners, cohort cards, interest cards, and favicon). Rendered application screenshots have not been captured into this repository yet.

To capture screenshots locally after starting the server:
1. Run the app locally (see [Section 17](#17-running-the-application)).
2. Capture views for `/`, `/explore` (light and night mode), `/destinations/india`, `/cohorts/[id]`, `/cohorts/[id]/chat`, `/onboarding/verification`, and `/profile`.
3. Store them under a directory such as `docs/screenshots/` and embed them here with relative Markdown links.

---

## 6. Technology Stack

| Category | Technology | Version (`package.json`) | Purpose |
| --- | --- | --- | --- |
| Language | TypeScript | `^5.8.3` | Strict static typing across UI, API routes, validators, and Prisma scripts (`strict: true`) |
| Full-Stack Framework | Next.js (App Router) | `^15.5.31` | Server Components, Client Components, Route Handlers (`src/app/api/**`), local font loading, production bundling |
| UI Library | React / React DOM | `^19.0.0` | Component rendering and client interactivity |
| Styling | Tailwind CSS / PostCSS / Autoprefixer | `^3.4.17` / `^8.5.3` / `^10.4.21` | Utility-first responsive layout and class-based dark mode |
| Class Helpers | `clsx`, `tailwind-merge` | `^2.1.1`, `^3.3.0` | Safe conditional class merging via `cn()` (`src/lib/utils.ts`) |
| Icons | `lucide-react` | `^0.511.0` | Consistent vector icons across navigation, cards, forms, and modals |
| Typography | `Rubik` (local `.ttf` files) | 6 weights (`300`–`800`) | Loaded offline via `next/font/local` in `src/app/layout.tsx` |
| Notifications (UI) | `sonner` | `^2.0.3` | Accessible toast feedback synced with light/night theme |
| Validation | `zod` | `^3.24.4` | Shared request and schema validation in `src/lib/validators.ts` |
| Authentication | `next-auth` (Auth.js v5) | `^5.0.0-beta.32` | JWT session management, Credentials provider, optional Google OAuth |
| Password Hashing | `bcryptjs` | `^3.0.2` | Salted bcrypt password hashing (`cost 12` on registration; `cost 10` for demo seed user) |
| Database | PostgreSQL | `16-alpine` (Docker) | Relational storage for users, catalog, cohorts, memberships, wishlists, KYC metadata, chat, polls, notifications |
| ORM | Prisma / `@prisma/client` | `^6.8.2` (installed `6.19.3`) | Schema definition, migrations/push, typed queries, row-locked transactions |
| File Storage | Node.js `fs/promises` | Built-in | Private local filesystem storage (`KYC_STORAGE_DIR`, default `./storage/kyc`) outside `public/` |
| Mobile Framework | None in this repo | — | Web-only application (no React Native/Expo runtime in this workspace) |
| Containerization | Docker Compose | Compose spec | Local PostgreSQL 16 service (`docker-compose.yml`) |
| Dev & Tooling | `tsx`, ESLint, `eslint-config-next` | `^4.19.4`, `^9.27.0`, `^15.5.31` | Running `prisma/seed.ts` and linting Next.js + TypeScript code |

> **External services:** Google OAuth is the only optional external service wired in code (activated when `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` are set). No email/SMTP provider, third-party KYC vendor, cloud object storage SDK, payment gateway, or WebSocket broker is integrated.

---

## 7. Project Architecture

### Architectural Summary
- **Frontend Layer**: Next.js App Router pages combine Server Components (for direct Prisma reads on `/`, `/explore`, `/destinations/[slug]`, `/cohorts/[id]`, `/cohorts/[id]/chat`, `/users/[id]`) with Client Components (for search/filter interactivity, carousel, auth forms, onboarding wizards, theme toggling, wishlists, profile/settings forms, and polling chat/polls).
- **Backend Layer**: 20 Next.js Route Handlers under `src/app/api/**` handle auth, registration, onboarding, private KYC file streaming, catalog filtering, atomic cohort membership, chat/polls, wishlists, profile updates, and notifications.
- **Database Layer**: Singleton `PrismaClient` (`src/lib/prisma.ts`) connects to PostgreSQL 16 over `DATABASE_URL`.
- **Auth Architecture**: Auth.js v5 uses `session: { strategy: "jwt" }` with HTTP-only cookies and re-hydrates `id`, `name`, `email`, `image`, `kycStatus`, and `interests` from PostgreSQL inside the `jwt` callback. There is **no `middleware.ts`**; authorization is enforced directly inside Route Handlers (`await auth()`) and client-side redirects on authenticated pages.
- **State Management**: No Redux or Zustand store is used. State consists of URL search params (`/explore`), React Context (`ThemeProvider` and Auth.js `SessionProvider`), local component state, and server-fetched PostgreSQL data.
- **File Storage**: Uploaded KYC ID documents and selfies are written outside `public/` under `KYC_STORAGE_DIR/<userId>/<filename>` with mode `0o600` and streamed exclusively through an authenticated, owner-checked Route Handler.

### 7.1 Overall System Architecture

```mermaid
flowchart TB
    Browser["User Browser (React 19 UI)"]
    NextApp["Next.js 15 App Router Server"]
    Pages["Server Component Pages (SSR)"]
    API["Route Handlers (src/app/api/*)"]
    AuthJS["Auth.js v5 (JWT + Cookies)"]
    Validators["Zod Validators (src/lib/validators.ts)"]
    Queries["Query Helpers (src/lib/queries.ts)"]
    Prisma["Prisma Client (src/lib/prisma.ts)"]
    PG["PostgreSQL 16 (docker-compose.yml)"]
    FS["Private Local Disk (./storage/kyc)"]
    Google["Google OAuth 2.0 (Optional)"]

    Browser -->|"Page navigation"| Pages
    Browser -->|"fetch JSON / FormData"| API
    Pages --> AuthJS
    Pages --> Queries
    API --> AuthJS
    API --> Validators
    API --> Queries
    API --> Prisma
    Queries --> Prisma
    Prisma --> PG
    API -->|"save / read private files"| FS
    AuthJS -.->|"Only if env keys set"| Google
    AuthJS --> Prisma
```

### 7.2 Frontend-to-Backend Communication

```mermaid
sequenceDiagram
    participant UI as "Client Component (Browser)"
    participant API as "Next.js Route Handler"
    participant Auth as "auth() (Auth.js JWT)"
    participant Zod as "Zod Schema"
    participant DB as "PostgreSQL (Prisma)"

    UI->>API: "HTTP request (JSON or multipart FormData)"
    API->>Auth: "Verify session cookie"
    alt "Protected endpoint and unauthenticated"
        Auth-->>API: "null"
        API-->>UI: "401 Unauthorized"
    else "Public endpoint or valid session"
        Auth-->>API: "session.user (id, kycStatus, interests)"
        opt "Write request"
            API->>Zod: "Validate request body"
            Zod-->>API: "Parsed data or 400 error"
        end
        API->>DB: "Prisma query or $transaction"
        DB-->>API: "Rows or conflict/not-found"
        API-->>UI: "JSON response with HTTP status"
    end
```

---

## 8. Project Directory Structure

Generated folders (`node_modules/`, `.next/`, `storage/`) and local secrets (`.env`) are excluded from the tree below.

```text
take_a_break/
├── docker-compose.yml                  # PostgreSQL 16 service ("take-a-break-postgres")
├── .env.example                        # Safe environment variable template
├── .gitignore                          # Ignores node_modules, .next, .env, storage/
├── eslint.config.mjs                   # ESLint flat config (Next.js core-web-vitals + TS)
├── next.config.ts                      # unoptimized images, Server Actions 8mb limit
├── postcss.config.mjs                  # Tailwind + Autoprefixer PostCSS config
├── tailwind.config.ts                  # darkMode: "class", brand/ink palette, Rubik font var
├── tsconfig.json                       # Strict TS config with "@/*" -> "./src/*" alias
├── package.json                        # Scripts and dependencies (name: "take-a-break")
├── package-lock.json                   # Locked dependency tree
├── README.md                           # Project documentation
├── prisma/
│   ├── schema.prisma                   # 4 enums and 14 relational models
│   └── seed.ts                         # Seeds 5 destinations, 18 cohorts, 27 travelers + demo user
├── public/
│   └── images/                         # 33 static travel photos, hero slides, avatar, favicon
└── src/
    ├── fonts/                          # 6 local Rubik TTF weights (300–800)
    ├── types/
    │   └── next-auth.d.ts              # Extends Session.user with id, kycStatus, interests
    ├── lib/
    │   ├── auth.ts                     # Auth.js v5 config (Credentials + optional Google, JWT)
    │   ├── constants.ts                # Filter options, interests, KYC doc types, hero slides
    │   ├── prisma.ts                   # Global PrismaClient singleton
    │   ├── queries.ts                  # Destination search/filter, cohort detail query helpers
    │   ├── storage.ts                  # Private KYC file write/read with path traversal guard
    │   ├── utils.ts                    # cn, currency/date formatting, daysLeft, matchScore, isAtLeast18
    │   └── validators.ts               # Zod schemas for auth, onboarding, profile, wishlist, chat, polls
    ├── components/
    │   ├── auth-form.tsx               # Shared Login / Sign Up form + optional Google button
    │   ├── avatar.tsx                  # UserAvatar (image or initials fallback)
    │   ├── cohort-chat-client.tsx      # 5s polling chat room + polls UI & create-poll form
    │   ├── cohort-join-card.tsx        # Sticky detail card: Join/Leave, Share, Wishlist, Chat link
    │   ├── explore-client.tsx          # Search, sort, URL-synced filters, mobile drawer, grid
    │   ├── footer.tsx                  # Site footer with Explore, My Cohorts, Wishlist, legal links
    │   ├── hero-carousel.tsx           # Accessible 3-slide carousel with keyboard & pause support
    │   ├── navbar.tsx                  # Sticky header, notifications bell, account menu, mobile bar
    │   ├── providers.tsx               # SessionProvider + ThemeProvider + themed Sonner Toaster
    │   ├── theme-provider.tsx          # Light/dark state, localStorage, OS theme listener
    │   ├── theme-toggle.tsx            # Sun / Moon header toggle button
    │   └── wishlist-button.tsx         # Heart toggle button backed by POST /api/wishlist/toggle
    └── app/
        ├── globals.css                 # Tailwind layers, color-scheme, .card-surface/.btn-*/.input-field
        ├── layout.tsx                  # Root layout, local Rubik font, zero-flash theme script
        ├── not-found.tsx               # Custom 404 page
        ├── page.tsx                    # Public landing page (featured destinations + carousel)
        ├── explore/page.tsx            # Server-loaded destination explorer
        ├── destinations/[slug]/page.tsx# Destination hero + cohorts grid
        ├── cohorts/[id]/
        │   ├── page.tsx                # Cohort details, members, itinerary, perks, join card
        │   └── chat/page.tsx           # Cohort group chat & trip polls page
        ├── users/[id]/page.tsx         # Privacy-safe public traveler profile
        ├── my-cohorts/page.tsx         # Joined cohorts dashboard + leave confirmation modal
        ├── wishlist/page.tsx           # Saved destinations and cohorts
        ├── profile/page.tsx            # Signed-in user hub, KYC badge, stats, links
        ├── settings/page.tsx           # Editable profile & travel interests
        ├── login/page.tsx              # AuthForm (initialMode="login")
        ├── signup/page.tsx             # AuthForm (initialMode="signup")
        ├── forgot-password/page.tsx    # Placeholder password-reset UI (no email backend)
        ├── onboarding/
        │   ├── page.tsx                # Step 1: Legal name, 18+ DOB, email, terms
        │   ├── verification/page.tsx   # Step 2: 3-step KYC wizard (ID upload + webcam/file selfie)
        │   └── interests/page.tsx      # Step 3: Travel interests grid
        ├── terms/page.tsx              # Draft Terms of Service
        ├── privacy/page.tsx            # Draft Privacy Policy
        └── api/                        # 20 Next.js Route Handlers (documented in Section 13)
```

---

## 9. How Take a Break Works

1. **Request Handling**: Public pages (`/`, `/explore`, `/destinations/[slug]`, `/cohorts/[id]`, `/cohorts/[id]/chat`, `/users/[id]`) are marked `export const dynamic = "force-dynamic"` and fetch live PostgreSQL data on every request. Static pages (`/login`, `/signup`, `/forgot-password`, `/onboarding/*`, `/my-cohorts`, `/wishlist`, `/profile`, `/settings`, `/terms`, `/privacy`, `/_not-found`) load shell HTML and hydrate via client fetches.
2. **Data Enrichment**: `src/lib/queries.ts` enriches raw Prisma rows before sending them to the UI:
   - Destinations receive `cohortCount`, personalized `matchScore`, and `isSaved` (when signed in).
   - Cohorts receive `memberCount` (`_count.members`), `daysLeft` (computed dynamically from `signupCutoff`), `isJoined`, and `isSaved`.
3. **Filtering Mechanics (`/explore`)**: Changes to search text or filters debounce for `220ms`, update the browser URL with `router.replace`, and call `GET /api/destinations?...`. Note: if the primary Prisma query with `tags: { hasSome: [query] }` returns zero rows for a search query (due to exact-case array matching in Postgres), `getDestinationsWithMeta()` runs a fallback query that performs case-insensitive substring matching on `name`, `country`, and `tags` in memory.
4. **Concurrency-Safe Cohort Joining**: `POST /api/cohorts/[id]/join` locks the target `Cohort` row inside a PostgreSQL transaction using `SELECT id FROM "Cohort" WHERE id = $1 FOR UPDATE`, recounts `CohortMember` rows, rejects with `409 Conflict` if full, and prevents duplicate entries via the unique `(cohortId, userId)` constraint.
5. **Group Chat & Polls**: `CohortChatClient` fetches `/messages` and `/polls` on mount and polls every `5000ms` via `setInterval`. Write endpoints confirm both authentication and an existing `CohortMember` row.

---

## 10. Authentication System

### 10.1 Authentication Overview

- **Library**: Auth.js v5 (`next-auth@^5.0.0-beta.32`) configured in `src/lib/auth.ts`, mounted at `src/app/api/auth/[...nextauth]/route.ts`.
- **Session Strategy**: Stateless **JWT** (`session: { strategy: "jwt" }`) stored in Auth.js HTTP-only cookies. No `@auth/prisma-adapter` is installed; `Account`, `Session`, and `VerificationToken` models exist in `prisma/schema.prisma` for schema readiness but are not populated by the active Auth.js config.
- **Providers**:
  1. **Credentials** (email + password) — always enabled; validates input with `loginSchema` and verifies passwords against `User.passwordHash` using `bcryptjs.compare()`.
  2. **Google OAuth** — conditionally enabled when both `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` are set (`isGoogleAuthEnabled`). The `signIn` callback upserts a `User` row by lowercased email and marks `emailVerified`.
- **Client Auth State**: Wrapped in `<SessionProvider>` (`src/components/providers.tsx`). Components call `useSession()` to read `{ data: session, status, update }`.
- **Logout**: `Navbar` and `/profile` call `signOut({ callbackUrl: "/" })`, clearing the Auth.js session cookie and redirecting to `/`.
- **Seeded Local Demo Account**: `prisma/seed.ts` creates a local demo user (`demo@takeabreak.app`; password defined in `prisma/seed.ts` — change or remove before public deployment). Seeded cohort member profiles have `passwordHash: null` and `isSeedTraveler: true`, so they cannot log in via Credentials.

### 10.2 Registration Flow

1. User opens `/signup` (or toggles to the **Sign up** tab on `/login`).
2. User enters **Full name** (2–80 chars), **Email**, optional **Phone** (max 24 chars), and **Password** (8–128 chars).
3. HTML5 input attributes (`required`, `type="email"`, `minLength={8}`) perform basic browser validation, and `AuthForm` submits `POST /api/auth/register`.
4. The backend validates the payload with `registerSchema` (Zod trims strings and lowercases `email`). Invalid input returns `400`.
5. Backend queries `prisma.user.findUnique({ where: { email } })`. Existing email returns `409 Conflict`.
6. Backend hashes the password with `bcrypt.hash(password, 12)`.
7. Backend inserts the `User` row (with `kycStatus` defaulting to `NOT_STARTED` and `interests` defaulting to `[]`) and creates a welcome `Notification` linking to `/onboarding`.
8. API returns `201 Created` with `{ user: { id, name, email } }` (no password hash returned).
9. `AuthForm` immediately calls `signIn("credentials", { email, password, redirect: false })` to establish a session, then navigates to `/onboarding` and runs `router.refresh()`. (If auto-login fails, it switches the form to Login mode with a toast.)

```mermaid
flowchart TD
    Start["User opens /signup"] --> Form["Enter name, email, optional phone, password"]
    Form --> PostReg["POST /api/auth/register"]
    PostReg --> ZodCheck{"registerSchema valid?"}
    ZodCheck -->|"No"| Err400["Return 400 with field message"]
    ZodCheck -->|"Yes"| DupCheck{"Email already exists?"}
    DupCheck -->|"Yes"| Err409["Return 409 Conflict"]
    DupCheck -->|"No"| Hash["bcrypt.hash(password, 12)"]
    Hash --> Insert["Create User + welcome Notification"]
    Insert --> Resp201["Return 201 Created"]
    Resp201 --> AutoLogin["Client calls signIn('credentials')"]
    AutoLogin -->|"Success"| Onboard["Navigate to /onboarding"]
    AutoLogin -->|"Error"| SwitchLogin["Switch tab to Login mode"]
```

### 10.3 Login Flow

1. User opens `/login` (with optional `?callbackUrl=...`, defaulting to `/explore`).
2. User enters **Email** and **Password** (password field includes a show/hide visibility toggle).
3. `AuthForm` submits `signIn("credentials", { email, password, redirect: false })`.
4. Auth.js validates CSRF token and invokes `authorize()` in `src/lib/auth.ts`:
   - Parses credentials with `loginSchema` (lowercases email).
   - Queries `prisma.user.findUnique({ where: { email } })`.
   - Rejects if user does not exist or `passwordHash` is `null` (e.g., OAuth-only or seed traveler accounts).
   - Runs `bcrypt.compare(password, user.passwordHash)`.
5. On failure, returns `null`; UI shows `"Invalid email or password."` inside a `role="alert"` banner.
6. On success, Auth.js runs `jwt` and `session` callbacks, sets the HTTP-only session cookie, shows a `"Welcome back!"` toast, navigates to `callbackUrl`, and calls `router.refresh()`.

*For Google OAuth*: clicking **Google** calls `signIn("google", { callbackUrl })`, completes Google consent, upserts the `User` row in the `signIn` callback, and lands on `callbackUrl`.

```mermaid
flowchart TD
    Start["User opens /login"] --> Choose{"Auth method"}
    Choose -->|"Email and Password"| Creds["signIn('credentials', redirect: false)"]
    Creds --> Authorize["authorize() in src/lib/auth.ts"]
    Authorize --> Parse["loginSchema.safeParse()"]
    Parse --> Lookup["Find User by email"]
    Lookup --> Verify{"Has passwordHash and bcrypt matches?"}
    Verify -->|"No"| Fail["Show 'Invalid email or password.'"]
    Verify -->|"Yes"| JwtCb["jwt callback loads DB profile fields"]
    Choose -->|"Google (if env keys set)"| OAuth["Google OAuth 2.0 redirect"]
    OAuth --> Upsert["signIn callback upserts User by email"]
    Upsert --> JwtCb
    JwtCb --> Cookie["Issue Auth.js JWT cookie"]
    Cookie --> Dest["Redirect to callbackUrl (default /explore)"]
```

### 10.4 Session and Token Management

| Aspect | Actual Implementation |
| --- | --- |
| Mechanism | Signed/encrypted Auth.js v5 JWT (`session: { strategy: "jwt" }`) |
| Secret | `AUTH_SECRET` environment variable |
| Host Trust | `trustHost: true` (configured in `src/lib/auth.ts`) |
| Separate Refresh Tokens | Not implemented (managed solely by Auth.js JWT cookie lifecycle) |
| Custom Token Claims | `sub` (`user.id`), `name`, `email`, `picture` (`image`), `kycStatus`, `interests` (typed in `src/types/next-auth.d.ts`) |
| Token Freshness | On every `jwt` callback invocation, `src/lib/auth.ts` queries `prisma.user.findFirst()` to refresh `id`, `name`, `email`, `image`, `kycStatus`, and `interests` |
| Token Expiration | Auth.js v5 default (no custom `maxAge` override set in `src/lib/auth.ts`) |
| Storage | Auth.js HTTP-only cookie managed by `next-auth` (not stored in `localStorage`) |
| Validation | Server-side via `await auth()` in Server Components and Route Handlers |
| Logout & Invalidation | `signOut({ callbackUrl: "/" })` clears the cookie; no server-side JWT blocklist or DB session revocation table is active |

> **Important:** Because `AUTH_SECRET` signs/encrypts session cookies, changing `AUTH_SECRET` invalidates all active cookies. There is no `middleware.ts` file; route-level protection happens inside each API handler and via client-side `useEffect` redirects on `/onboarding`, `/onboarding/verification`, `/onboarding/interests`, and `/settings`.

---

## 11. Identity and ID Verification System

### 11.1 Verification Overview

Identity verification is part of **Step 2** of onboarding (`/onboarding/verification`) and is also linked from the account menu and `/profile`.

- **Purpose**: Collects a government-issued ID document and a selfie so accounts can be reviewed for group-travel safety.
- **Supported Document Types (`KycDocType` enum)**:
  - `PASSPORT` (Passport)
  - `LICENSE` (Driver's License)
  - `AADHAR` (Aadhar Card)
- **What Is NOT Implemented**:
  - **No OCR** or text extraction from ID cards.
  - **No face matching** or liveness detection between selfie and ID.
  - **No third-party KYC provider** (e.g., Stripe Identity, Persona, DigiLocker, Onfido).
  - **No Aadhaar number input, UIDAI verification, or government API lookup.**
  - **No manual admin review dashboard or approval API** (`reviewedAt` and `notes` columns exist in the schema, but no UI or route writes them).
- **Mandatory or Optional?**: **Optional during onboarding.** Every onboarding page includes a **"Skip for now"** link, and users can browse, join cohorts, wishlist, and chat regardless of `kycStatus`.

### 11.2 Complete Verification Workflow

1. Signed-in user opens `/onboarding/verification` (unauthenticated visitors are redirected to `/login?callbackUrl=/onboarding/verification`).
2. **Step 0 — ID Upload**:
   - User selects a document type (`PASSPORT`, `LICENSE`, or `AADHAR`).
   - User drags and drops or picks a file (`image/jpeg`, `image/png`, or `application/pdf`, max 5 MB). Images display a local `URL.createObjectURL` preview; PDFs display filename and KB size.
   - **Next** remains disabled until both `docType` and `idFile` are present.
3. **Step 1 — Selfie**:
   - User clicks **Open webcam** (uses `navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })` and captures a frame onto an HTML `<canvas>` as `selfie.jpg` at JPEG quality `0.85`), **or** uploads a `JPG`/`PNG` photo (max 5 MB).
   - Media stream tracks are stopped on capture, cancel, step navigation, and unmount.
   - **Next** remains disabled until `selfieFile` is present.
4. **Step 2 — Review & Submit**:
   - Displays chosen document type, ID preview, and selfie preview.
   - User clicks **Submit verification**, sending `POST /api/onboarding/kyc` with `FormData` (`docType`, `idFile`, `selfieFile`).
5. **Backend Processing**:
   - Verifies session (`401` if unauthenticated).
   - Validates `docType` against `["PASSPORT", "LICENSE", "AADHAR"]`.
   - Validates both entries are `File` instances, checks `file.type` MIME against allowlists, and verifies size `<= 5 MB`.
   - Saves both files privately under `KYC_STORAGE_DIR/<safeUserId>/<kind>-<timestamp>-<randomHex>.<ext>` with file mode `0o600`.
   - Inside `prisma.$transaction`, inserts `KycSubmission` (`status: "PENDING"`), updates `User.kycStatus` to `"PENDING"`, and creates a `"Verification submitted"` `Notification`.
   - Returns `201 Created` with submission metadata (no raw disk paths returned).
6. **Post-Submit**: Shows a success toast and navigates to `/onboarding/interests`. Users see the updated status badge (`Verification Pending`) on `/profile`.

```mermaid
flowchart TD
    Open["User opens /onboarding/verification"] --> AuthCheck{"Signed in?"}
    AuthCheck -->|"No"| LoginRedir["Redirect to /login"]
    AuthCheck -->|"Yes"| Step0["Step 0: Select ID type and upload JPG/PNG/PDF (max 5 MB)"]
    Step0 -->|"Skip for now"| Interests["/onboarding/interests"]
    Step0 --> Step1["Step 1: Webcam capture or upload JPG/PNG selfie (max 5 MB)"]
    Step1 --> Step2["Step 2: Review ID and selfie"]
    Step2 --> Upload["POST /api/onboarding/kyc (FormData)"]
    Upload --> ServerVal{"Auth, docType, MIME, size <= 5 MB valid?"}
    ServerVal -->|"No"| Err["Return 400 or 401"]
    ServerVal -->|"Yes"| SaveDisk["Write files to KYC_STORAGE_DIR/userId (mode 0600)"]
    SaveDisk --> Tx["Transaction: Create KycSubmission (PENDING), set User.kycStatus=PENDING, add Notification"]
    Tx --> Resp["Return 201 Created"]
    Resp --> Interests
```

### 11.3 Document Verification Logic

| Check | Client (`verification/page.tsx`) | Server (`api/onboarding/kyc/route.ts` & `src/lib/storage.ts`) |
| --- | --- | --- |
| Document Type | `<select>` from `KYC_DOC_OPTIONS` | Strict allowlist `["PASSPORT", "LICENSE", "AADHAR"]` |
| ID File MIME | `accept` attr + `file.type` check (`image/jpeg`, `image/png`, `application/pdf`) | `ALLOWED_DOC_MIMES` Set check |
| Selfie MIME | `accept` attr + `file.type` check (`image/jpeg`, `image/png`) | `ALLOWED_SELFIE_MIMES` Set check |
| File Size | `file.size <= 5 * 1024 * 1024` (5 MB) | `MAX_KYC_FILE_BYTES = 5 * 1024 * 1024` (5 MB) |
| Magic-Byte / Content Sniffing | Not implemented | Not implemented (relies on `file.type`) |
| Filename Sanitization | N/A | Generates random filename (`crypto.randomBytes(6).toString("hex")`); stores `path.basename(file.name).slice(0, 120)` only as metadata |
| Path Traversal Guard | N/A | Uses `path.basename(userId)` on write; verifies `resolved.startsWith(STORAGE_ROOT + path.sep)` on read |
| OCR / Face Match / Malware Scan | Not implemented | Not implemented |
| Database Records | N/A | `KycSubmission` row + `User.kycStatus = "PENDING"` + `Notification` |

### 11.4 Verification Status

Defined by the `KycStatus` enum in `prisma/schema.prisma`:

| Enum Value | UI Badge (`/profile`) | How It Is Set in Current Code |
| --- | --- | --- |
| `NOT_STARTED` | `Unverified` (gray) | Default for all newly registered users |
| `PENDING` | `Verification Pending` (amber) | Set automatically on `POST /api/onboarding/kyc` (and for `demo@takeabreak.app` in `seed.ts`) |
| `VERIFIED` | `Verified` (green) + `Verified traveler` badge on `/users/[id]` | Set on seeded traveler profiles in `seed.ts`; **no API/admin UI transitions a real user here yet** |
| `REJECTED` | `Verification Needed` (red) | Defined in schema and UI badge map; **no API/admin UI sets this yet** |

### 11.5 Security and Privacy (KYC)

**Implemented:**
- Files are stored **outside `public/`** (`storage/` is also in `.gitignore`) so they cannot be fetched via static URLs.
- Written with POSIX mode `0o600` (owner read/write only).
- Raw filesystem paths (`docFilePath`, `selfiePath`) are never returned by `GET /api/onboarding/kyc` or `POST /api/onboarding/kyc`.
- Retrieval endpoint `GET /api/onboarding/kyc/[submissionId]/file` requires an authenticated session (`401` otherwise), enforces ownership (`submission.userId === session.user.id`, returning `404` for other users), validates resolved path containment, and sets `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`.
- Public traveler profiles (`/users/[id]`, `/api/users/[id]`) never expose KYC documents, submission metadata, DOB, legal names, email, or phone.

**Not yet implemented (required before production):**
- Application-level or KMS encryption at rest (files currently rely on host filesystem permissions).
- Virus/malware scanning and magic-byte validation on uploaded files.
- Cloud object storage with short-lived signed URLs (local disk does not persist across ephemeral containers or scale horizontally).
- Automated retention/deletion policy for sensitive government ID images.
- Admin RBAC review workflow and audit logging for staff viewing ID documents.

---

## 12. Complete User Journey

```mermaid
flowchart TD
    Home["/ (Landing Page)"]
    Explore["/explore (Public Destinations + Filters)"]
    Dest["/destinations/slug (Destination Cohorts)"]
    Cohort["/cohorts/id (Cohort Details)"]
    Chat["/cohorts/id/chat (Chat and Polls)"]
    Traveler["/users/id (Public Profile)"]
    Login["/login or /signup"]
    Onb1["/onboarding (Legal Name, 18+ DOB, Terms)"]
    Onb2["/onboarding/verification (ID + Selfie)"]
    Onb3["/onboarding/interests (8 Categories)"]
    MyCohorts["/my-cohorts (Joined Cohorts)"]
    Wishlist["/wishlist (Saved Items)"]
    Profile["/profile (Account Hub)"]
    Settings["/settings (Edit Bio and Interests)"]

    Home -->|"Explore destinations"| Explore
    Home -->|"Create free account"| Login
    Login -->|"New signup"| Onb1
    Login -->|"Returning user"| Explore
    Onb1 -->|"Save or Skip"| Onb2
    Onb2 -->|"Submit or Skip"| Onb3
    Onb3 -->|"Save or Skip"| Explore
    Explore -->|"Check cohorts"| Dest
    Explore -->|"Heart icon (auth)"| Wishlist
    Dest -->|"View insights"| Cohort
    Cohort -->|"Tap member card"| Traveler
    Cohort -->|"Group chat and polls"| Chat
    Cohort -->|"Join (auth, atomic lock)"| MyCohorts
    MyCohorts -->|"Chat"| Chat
    MyCohorts -->|"Insights"| Cohort
    Profile --> MyCohorts
    Profile --> Wishlist
    Profile --> Settings
    Profile --> Onb2
    Profile --> Traveler
```

---

## 13. API Documentation

All endpoints live under `src/app/api/**`. Authentication uses the Auth.js HTTP-only session cookie.

### 13.1 Summary Table

| Method | Endpoint | Auth | Membership Required | Source File |
| --- | --- | --- | --- | --- |
| `GET`/`POST` | `/api/auth/[...nextauth]` | Managed by Auth.js | No | `src/app/api/auth/[...nextauth]/route.ts` |
| `POST` | `/api/auth/register` | Public | No | `src/app/api/auth/register/route.ts` |
| `POST` | `/api/onboarding/profile` | Required (`401`) | No | `src/app/api/onboarding/profile/route.ts` |
| `GET` | `/api/onboarding/kyc` | Required (`401`) | No | `src/app/api/onboarding/kyc/route.ts` |
| `POST` | `/api/onboarding/kyc` | Required (`401`) | No | `src/app/api/onboarding/kyc/route.ts` |
| `GET` | `/api/onboarding/kyc/[submissionId]/file` | Required (`401`) + Owner (`404`) | No | `src/app/api/onboarding/kyc/[submissionId]/file/route.ts` |
| `POST` | `/api/onboarding/interests` | Required (`401`) | No | `src/app/api/onboarding/interests/route.ts` |
| `GET` | `/api/destinations` | Public (personalized if signed in) | No | `src/app/api/destinations/route.ts` |
| `GET` | `/api/destinations/[slug]` | Public (flags `isJoined`/`isSaved` if signed in) | No | `src/app/api/destinations/[slug]/route.ts` |
| `GET` | `/api/cohorts/[id]` | Public (flags `isJoined`/`isSaved` if signed in) | No | `src/app/api/cohorts/[id]/route.ts` |
| `POST` | `/api/cohorts/[id]/join` | Required (`401`) | No | `src/app/api/cohorts/[id]/join/route.ts` |
| `POST` | `/api/cohorts/[id]/leave` | Required (`401`) | No | `src/app/api/cohorts/[id]/leave/route.ts` |
| `GET` | `/api/cohorts/[id]/messages` | Public | No | `src/app/api/cohorts/[id]/messages/route.ts` |
| `POST` | `/api/cohorts/[id]/messages` | Required (`401`) | Yes (`403`) | `src/app/api/cohorts/[id]/messages/route.ts` |
| `GET` | `/api/cohorts/[id]/polls` | Public (includes `userVotedOptionId` if signed in) | No | `src/app/api/cohorts/[id]/polls/route.ts` |
| `POST` | `/api/cohorts/[id]/polls` | Required (`401`) | Yes (`403`) | `src/app/api/cohorts/[id]/polls/route.ts` |
| `POST` | `/api/cohorts/[id]/polls/[pollId]/vote` | Required (`401`) | Yes (`403`) | `src/app/api/cohorts/[id]/polls/[pollId]/vote/route.ts` |
| `GET` | `/api/my-cohorts` | Required (`401`) | No | `src/app/api/my-cohorts/route.ts` |
| `GET` | `/api/wishlist` | Required (`401`) | No | `src/app/api/wishlist/route.ts` |
| `POST` | `/api/wishlist/toggle` | Required (`401`) | No | `src/app/api/wishlist/toggle/route.ts` |
| `GET` | `/api/profile` | Required (`401`) | No | `src/app/api/profile/route.ts` |
| `PATCH` | `/api/profile` | Required (`401`) | No | `src/app/api/profile/route.ts` |
| `GET` | `/api/users/[id]` | Public | No | `src/app/api/users/[id]/route.ts` |
| `GET` | `/api/notifications` | Public (returns `[]` if signed out) | No | `src/app/api/notifications/route.ts` |
| `PATCH` | `/api/notifications` | Required (`401`) | No | `src/app/api/notifications/route.ts` |

### 13.2 Detailed Endpoint Contracts

#### Auth & Registration
- **`GET`/`POST /api/auth/[...nextauth]`**: Standard Auth.js v5 endpoints (e.g., `csrf`, `session`, `providers`, `signin`, `callback/credentials`, `callback/google`, `signout`).
- **`POST /api/auth/register`**
  - Body: `{ name: string (2–80), email: string, phone?: string (<=24), password: string (8–128) }`
  - `201`: `{ user: { id, name, email } }`
  - Errors: `400` validation error, `409` duplicate email, `500` server error.

#### Onboarding & KYC
- **`POST /api/onboarding/profile`** *(Auth required)*
  - Body: `{ legalFirstName, legalLastName, dob: "YYYY-MM-DD" (must be >= 18), email, acceptTerms: true }`
  - Note: Validates `email`, but only persists `legalFirstName`, `legalLastName`, `dob`, and `termsAcceptedAt`.
  - `200`: `{ profile: { id, legalFirstName, legalLastName, dob, termsAcceptedAt } }`
  - Errors: `400` invalid input / under 18 / terms unchecked, `401`, `500`.
- **`GET /api/onboarding/kyc`** *(Auth required)*
  - `200`: `{ submission: { id, docType, docMimeType, docOrigName, status, submittedAt, reviewedAt } | null }`
  - Errors: `401`.
- **`POST /api/onboarding/kyc`** *(Auth required, `multipart/form-data`)*
  - Fields: `docType` (`PASSPORT` | `LICENSE` | `AADHAR`), `idFile` (`JPG`/`PNG`/`PDF`, `<= 5 MB`), `selfieFile` (`JPG`/`PNG`, `<= 5 MB`).
  - `201`: `{ submission: { id, docType, docOrigName, status: "PENDING", submittedAt } }`
  - Errors: `400` invalid docType/file/MIME/size, `401`, `500`.
- **`GET /api/onboarding/kyc/[submissionId]/file?kind=doc|selfie`** *(Auth + ownership required)*
  - Query: `kind` defaults to `"doc"`; `"selfie"` streams the selfie.
  - `200`: Raw binary stream with `Content-Type`, `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`.
  - Errors: `401`, `404` (missing, wrong owner, or unreadable file).
- **`POST /api/onboarding/interests`** *(Auth required)*
  - Body: `{ interests: string[] (max 12, each 1–40 chars) }`
  - `200`: `{ interests: string[] }`
  - Errors: `400`, `401`, `500`.

#### Destinations & Cohorts
- **`GET /api/destinations`** *(Public)*
  - Query params: `q`, `weather`, `maxGroup` (number), `continent` (repeatable), `timeZone` (repeatable), `sort` (`match` | `price-asc` | `price-desc` | `group-asc`).
  - `200`: `{ destinations: Array<{ id, slug, name, country, countryCode, continent, season, weather, timeZone, startingPriceCents, currency, groupMax, tags, description, imageUrl, cohortCount, matchScore, isSaved }> }`
- **`GET /api/destinations/[slug]`** *(Public)*
  - `200`: `{ destination: { ...destinationFields, isSaved, cohorts: Array<{ id, slug, title, locationLabel, description, imageUrl, travelStart, travelEnd, signupCutoff, daysLeft, capacity, memberCount, priceCents, currency, offerText, tags, isJoined, isSaved }> } }`
  - Errors: `404`.
- **`GET /api/cohorts/[id]`** *(Public; accepts `id` or `slug`)*
  - `200`: `{ cohort: { id, slug, title, locationLabel, description, imageUrl, travelStart, travelEnd, signupCutoff, daysLeft, capacity, memberCount, priceCents, currency, offerText, tags, sharedInterests, perks, destination, itinerary, members, messageCount, pollCount, isJoined, isSaved } }`
  - Errors: `404`.
- **`POST /api/cohorts/[id]/join`** *(Auth required; accepts `id` or `slug`)*
  - `200`: `{ joined: true, memberCount, capacity, cohortTitle }` or `{ alreadyJoined: true, memberCount, capacity, cohortTitle }`
  - Errors: `401`, `404`, `409` (`"This cohort is already full."`), `500`.
- **`POST /api/cohorts/[id]/leave`** *(Auth required; accepts `id` or `slug`)*
  - `200`: `{ joined: false, memberCount, capacity }`
  - Errors: `401`, `404`.

#### Chat & Polls
- **`GET /api/cohorts/[id]/messages`** *(Public; max 150 oldest-first)*
  - `200`: `{ messages: Array<{ id, body, createdAt, user: { id, name, image } }> }`
  - Errors: `404`.
- **`POST /api/cohorts/[id]/messages`** *(Auth + membership required)*
  - Body: `{ body: string (1–1000 chars) }`
  - `201`: `{ message: { id, body, createdAt, user: { id, name, image } } }`
  - Errors: `400`, `401`, `403` (not a member), `404`.
- **`GET /api/cohorts/[id]/polls`** *(Public; newest-first)*
  - `200`: `{ polls: Array<{ id, question, createdAt, totalVotes, userVotedOptionId, options: Array<{ id, label, votes }> }> }`
  - Errors: `404`.
- **`POST /api/cohorts/[id]/polls`** *(Auth + membership required)*
  - Body: `{ question: string (4–160 chars), options: string[] (2–6 items, each 1–80 chars) }`
  - `201`: `{ poll: { id, question, createdAt, totalVotes: 0, userVotedOptionId: null, options: Array<{ id, label, votes: 0 }> } }`
  - Errors: `400`, `401`, `403`, `404`.
- **`POST /api/cohorts/[id]/polls/[pollId]/vote`** *(Auth + membership required)*
  - Body: `{ optionId: string }`
  - `200`: `{ votedOptionId: string }` (upserts on `(pollId, userId)`).
  - Errors: `400`, `401`, `403`, `404` (cohort or option mismatch).

#### User, Wishlist & Notifications
- **`GET /api/my-cohorts`** *(Auth required)*
  - `200`: `{ cohorts: Array<{ id, slug, title, locationLabel, imageUrl, tags, travelStart, travelEnd, daysLeft, capacity, memberCount, priceCents, currency, role, destination }> }`
  - Errors: `401`.
- **`GET /api/wishlist`** *(Auth required)*
  - `200`: `{ destinations: Array<...>, cohorts: Array<...> }`
  - Errors: `401`.
- **`POST /api/wishlist/toggle`** *(Auth required)*
  - Body: `{ targetType: "DESTINATION" | "COHORT", targetId: string }`
  - `200`: `{ saved: boolean }`
  - Errors: `400`, `401`.
- **`GET /api/profile`** *(Auth required)*
  - `200`: `{ user: { id, name, email, phone, image, legalFirstName, legalLastName, dob, bio, homeCity, country, interests, kycStatus, createdAt, _count: { cohortMemberships, wishlists } } }`
  - Errors: `401`, `404`.
- **`PATCH /api/profile`** *(Auth required)*
  - Body: `{ name (2–80), phone? (<=24), bio? (<=320), homeCity? (<=80), country? (<=80), interests? (<=12) }`
  - `200`: `{ user: { id, name, email, phone, image, bio, homeCity, country, interests, kycStatus } }`
  - Errors: `400`, `401`, `500`.
- **`GET /api/users/[id]`** *(Public)*
  - `200`: `{ traveler: { id, name, image, bio, homeCity, country, interests, isVerified, joinedYear, cohorts: Array<{ id, slug, title, locationLabel, imageUrl, travelStart, travelEnd, role }> } }`
  - Errors: `404`.
- **`GET /api/notifications`** *(Public)*
  - `200`: `{ notifications: Array<{ id, userId, title, message, href, read, createdAt }> }` (empty array when signed out; max 20 newest-first).
- **`PATCH /api/notifications`** *(Auth required)*
  - Marks all unread notifications for the current user as `read: true`.
  - `200`: `{ ok: true }`
  - Errors: `401`.

---

## 14. Database and Data Management

Schema defined in `prisma/schema.prisma` (PostgreSQL 16 via Prisma 6).

### Enums
- `KycStatus`: `NOT_STARTED`, `PENDING`, `VERIFIED`, `REJECTED`
- `KycDocType`: `PASSPORT`, `LICENSE`, `AADHAR`
- `CohortRole`: `HOST`, `MEMBER`
- `WishlistTargetType`: `DESTINATION`, `COHORT`

### Entity Relationships

```mermaid
erDiagram
    User ||--o{ CohortMember : joins
    User ||--o{ WishlistItem : saves
    User ||--o{ KycSubmission : submits
    User ||--o{ ChatMessage : posts
    User ||--o{ PollVote : casts
    User ||--o{ Notification : receives
    User ||--o{ Account : has
    User ||--o{ Session : has
    Destination ||--o{ Cohort : contains
    Cohort ||--o{ CohortItineraryDay : outlines
    Cohort ||--o{ CohortMember : includes
    Cohort ||--o{ ChatMessage : hosts
    Cohort ||--o{ Poll : hosts
    Poll ||--o{ PollOption : offers
    PollOption ||--o{ PollVote : counts
```

### Models Summary (14 Tables)
| Model | Key Constraints & Indexes | Notes |
| --- | --- | --- |
| `User` | `@unique email` | Stores auth credentials (`passwordHash`), legal details, `interests[]`, `kycStatus`, `isSeedTraveler` |
| `Account`, `Session`, `VerificationToken` | Standard Auth.js unique constraints | Present in schema; **not actively populated** under JWT strategy |
| `Destination` | `@unique slug` | 5 seeded destinations (`indonesia`, `greece`, `costa-rica`, `japan`, `india`) |
| `Cohort` | `@unique slug`, `@@index([destinationId])` | 18 seeded cohorts with 2027 travel dates and `signupCutoff` |
| `CohortItineraryDay` | `@@unique([cohortId, dayNumber])` | 3 structured days per seeded cohort |
| `CohortMember` | `@@unique([cohortId, userId])`, `@@index([userId])` | Tracks `HOST` / `MEMBER` role and join timestamp |
| `WishlistItem` | `@@unique([userId, targetType, targetId])`, `@@index([userId])` | Polymorphic bookmark (`DESTINATION` or `COHORT`) |
| `KycSubmission` | `@@index([userId])` | Stores doc type, private relative paths, MIME types, original filename, status, timestamps |
| `ChatMessage` | `@@index([cohortId, createdAt])` | Text messages linked to cohort and user |
| `Poll` / `PollOption` / `PollVote` | `@@unique([pollId, userId])` on `PollVote` | One active vote per user per poll (changeable via upsert) |
| `Notification` | `@@index([userId, createdAt])` | Welcome, join, and verification notifications |

### Seeding (`prisma/seed.ts`)
Running `npm run db:seed` is idempotent (`upsert` + count checks) and populates:
- **27** seed traveler profiles (`isSeedTraveler: true`, `passwordHash: null`, `kycStatus: VERIFIED`)
- **1** local demo account (`demo@takeabreak.app`, `kycStatus: PENDING`; password defined in `prisma/seed.ts`)
- **5** destinations (`Bali, Indonesia`, `Santorini, Greece`, `Costa Rica`, `Kyoto, Japan`, `India`)
- **18** cohorts across the 5 destinations, each with 3 itinerary days, starter chat messages, and 1 trip poll
- **1** welcome notification for the demo user

### Docker Compose Volume
`docker-compose.yml` pins `name: take-a-break`, container `take-a-break-postgres`, and persistent volume `take_a_break_pgdata`. Running `docker compose stop` preserves all database data.

---

## 15. Installation and Setup

### Prerequisites
- **Node.js** `20+` (verified in this workspace with Node `v24.22.3` and npm `11.19.1`)
- **Docker** with Docker Compose (for local PostgreSQL 16), *or* an existing PostgreSQL 16 instance
- **OpenSSL** (`openssl rand -base64 32` for generating `AUTH_SECRET`)
  - *Runtime note:* On Linux hosts shipping OpenSSL `4.x` (`libssl.so.4`), Prisma 6 logs a harmless detection warning (`Defaulting to "openssl-1.1.x"`). In production containers, prefer an OpenSSL 3 base image (such as `node:22-bookworm-slim` with `openssl` installed).

### Step-by-Step Setup

1. **Enter the project directory:**
   ```bash
   cd /path/to/take_a_break
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Create environment configuration:**
   ```bash
   cp .env.example .env
   ```
   Generate a strong secret and replace `AUTH_SECRET` in `.env`:
   ```bash
   openssl rand -base64 32
   ```
4. **Start PostgreSQL:**
   ```bash
   docker compose up -d --wait
   ```
5. **Generate Prisma Client, push schema, and seed data:**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
6. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## 16. Environment Variables

All variables are defined in `.env.example`. Never commit `.env` (already excluded by `.gitignore`).

| Variable | Purpose | Required |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma (`postgresql://USER:PASSWORD@HOST:5432/DB?schema=public`) | Yes |
| `AUTH_SECRET` | Random secret used by Auth.js v5 to sign and encrypt session JWT cookies | Yes |
| `AUTH_URL` | Base canonical URL for Auth.js callbacks (e.g., `http://localhost:3000`) | Recommended |
| `AUTH_GOOGLE_ID` | Google OAuth 2.0 client ID; leaving blank hides/disables Google sign-in | Optional |
| `AUTH_GOOGLE_SECRET` | Google OAuth 2.0 client secret; required alongside `AUTH_GOOGLE_ID` | Optional |
| `KYC_STORAGE_DIR` | Filesystem directory outside `public/` for private KYC uploads (defaults to `./storage/kyc`) | Optional |

### Safe `.env.example` Reference
```env
DATABASE_URL="postgresql://take_a_break:take_a_break_dev_password@localhost:5432/take_a_break?schema=public"
AUTH_SECRET="replace-with-a-strong-random-secret"
AUTH_URL="http://localhost:3000"
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""
KYC_STORAGE_DIR="./storage/kyc"
```

When enabling Google OAuth, register this authorized redirect URI in Google Cloud Console:
```text
http://localhost:3000/api/auth/callback/google
```

---

## 17. Running the Application

Available scripts from `package.json`:

| Command | Action |
| --- | --- |
| `npm run dev` | Starts Next.js development server at `http://localhost:3000` |
| `npm run build` | Runs `prisma generate && next build` for production compilation |
| `npm run start` | Serves the compiled production bundle (`.next/`) at `http://localhost:3000` |
| `npm run lint` | Runs `next lint` (ESLint) |
| `npm run typecheck` | Runs `tsc --noEmit` in strict mode |
| `npm run db:generate` | Regenerates Prisma Client |
| `npm run db:push` | Pushes `prisma/schema.prisma` directly to PostgreSQL |
| `npm run db:migrate` | Runs `prisma migrate dev` (creates migration files) |
| `npm run db:seed` | Executes `tsx prisma/seed.ts` (idempotent seed) |
| `npm run db:studio` | Opens Prisma Studio database inspector |

### Typical Production Local Run
```bash
docker compose start   # or: docker compose up -d --wait
npm run build
npm run start
```

### Stopping Services (Preserving Data)
```bash
# Stop the Next.js process with Ctrl+C
docker compose stop
```

*Note:* This project is web-only; there is no separate mobile target in this workspace.

---

## 18. Testing

### Available Checks
There is **no automated test framework** (no Jest, Vitest, Playwright, Cypress, or `tests/` directory) configured in `package.json`. Quality verification currently consists of:
- `npm run typecheck` (TypeScript strict checking)
- `npm run lint` (ESLint Next.js + TypeScript rules)
- `npm run build` (Prisma client generation, webpack bundling, type/lint checks, static page generation)
- Manual or scripted HTTP verification against a running PostgreSQL instance

### Verified Checks (Executed Earlier in This Workspace)
- `npm run build` passed after all final edits (including renaming to **Take a Break** and adding/reverting night mode tweaks): `25/25` static pages generated, zero type or lint errors, all `38` page/API routes compiled cleanly.
- Live HTTP smoke tests executed against the running Next.js production server and PostgreSQL 16 (before the final brand-rename copy step, which did not alter API logic):
  - All public SSR routes returned `200` without error boundaries.
  - Destination filters (`weather=Pleasant` -> India, `timeZone=GMT+9` -> Japan) verified.
  - Public traveler profiles confirmed not to leak `email`, `dob`, `phone`, or `passwordHash`.
  - Unauthenticated calls to protected routes returned `401`.
  - Credentials login, registration (`201`), duplicate email (`409`), server-side 18+ DOB gate (`400` / `200`), interests save, atomic join/leave, wishlist toggle, chat (`403` non-member / `201` member), poll voting, and private KYC upload + owner file streaming (`X-Content-Type-Options: nosniff`) + cross-user `404` isolation all passed.

### Not Automatically Verified
- Automated visual/browser E2E UI testing (Chrome remote debugging was unavailable in this environment, so visual rendering, webcam capture, drag-and-drop, and dark-mode visual contrast have not been verified by an automated browser).
- Google OAuth end-to-end consent flow (requires live `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`).
- Concurrent race-condition stress test against `POST /api/cohorts/[id]/join`.

### Manual Verification Checklist
1. **Authentication**: Sign up at `/signup`, verify redirect to `/onboarding`, log out, sign back in at `/login` with wrong password (expect error alert) and correct password (expect redirect to `/explore`).
2. **Onboarding & KYC**: Test under-18 DOB (expect rejection), valid 18+ DOB, upload ID (JPG/PNG/PDF, test >5 MB rejection), test webcam or photo selfie, submit, confirm `Verification Pending` badge on `/profile`, and verify another user receives `404` on `/api/onboarding/kyc/<id>/file`.
3. **Explore & Cohorts**: Filter by weather/group size/continent/time zone, copy the URL and reload to confirm filter persistence, join a cohort, confirm spot count increments on `/destinations/[slug]` and appears in `/my-cohorts`, then leave via confirmation modal.
4. **Chat & Polls**: Attempt to post while not joined (hidden in UI; API returns `403`), join, send a message, vote on a poll, switch vote, and create a new poll.
5. **Night Mode**: Toggle the moon/sun icon in the header, reload the page, and confirm the theme persists without flashing.

---

## 19. Security and Privacy

### Existing Protections
- **Password hashing**: `bcryptjs` (`cost 12` on registration; `cost 10` for the local seed demo user). Seeded traveler accounts have `passwordHash: null`.
- **Input validation**: Zod schemas (`src/lib/validators.ts`) validate registration, login, onboarding profile (including 18+ age check), interests, profile updates, wishlist toggles, chat messages, polls, and votes.
- **SQL injection prevention**: Prisma parameterized queries and tagged template literal `tx.$queryRaw` (no string interpolation in SQL).
- **Concurrency safety**: Row-level lock (`FOR UPDATE`) inside `prisma.$transaction` on cohort joins prevents overbooking.
- **Authorization**: Protected API routes call `await auth()` and check ownership or `CohortMember` membership before writes or private reads.
- **Private KYC isolation**: Files saved outside `public/` with mode `0o600`, randomized filenames, path traversal protection (`path.basename` + resolved prefix check), `Cache-Control: private, no-store`, and `X-Content-Type-Options: nosniff`.
- **Public data minimization**: `/users/[id]` and `/api/users/[id]` select only non-sensitive traveler fields (`name`, `image`, `bio`, `homeCity`, `country`, `interests`, `kycStatus === "VERIFIED"`, `joinedYear`, cohorts).
- **Secret hygiene**: `.env` and `storage/` are gitignored; `.env.example` contains only placeholders.

### Security Limitations
- **No rate limiting** on `/api/auth/register`, login callbacks, chat posting, poll creation, or KYC uploads.
- **No security headers** (CSP, HSTS, `X-Frame-Options`, `Referrer-Policy`) configured in `next.config.ts`.
- **No email verification** on Credentials sign-up (`emailVerified` is only set for Google OAuth).
- **No password reset backend** (`/forgot-password` is a non-sending placeholder).
- **No `middleware.ts`**; unauthenticated users can briefly render shell UI on client-side pages (`/onboarding*`, `/settings`) before redirecting to `/login`.
- **KYC file validation** trusts client-reported `file.type` MIME headers (no magic-byte verification or malware scanning).
- **KYC files unencrypted at application level** on local disk (mode `0o600` only).
- **Dependency audit notes** (from earlier `npm audit` run):
  - `next-auth` was upgraded to `5.0.0-beta.32` to resolve critical `@auth/core` advisories.
  - Remaining transitive advisories were left in place to avoid breaking major upgrades (`postcss` via `next@15`, `zod@3`, optional `sharp` while `images.unoptimized: true`, and Prisma CLI dependencies `deepmerge-ts`/`effect`). Review `npm audit` before production deployment.
- **Auth.js v5 beta**: `next-auth@5.0.0-beta.32` is a pre-release version; track stable releases.
- **Hardcoded demo credentials** in `prisma/seed.ts` and `docker-compose.yml` are strictly for local development and must be changed or omitted in production.

---

## 20. Known Limitations

1. **No automated test suite** (unit, integration, or E2E browser tests).
2. **No real-time WebSockets** for chat or polls — `CohortChatClient` polls every 5 seconds.
3. **No admin/KYC review workflow** — `KycSubmission.status` remains `PENDING` until modified directly in PostgreSQL.
4. **No OCR, face matching, or third-party KYC integration**.
5. **No password-reset email delivery** or email-verification workflow.
6. **No booking, deposit, refund, or split-payment engine** despite trip prices being displayed.
7. **Onboarding email field is not persisted** — `POST /api/onboarding/profile` validates `email` via Zod but does not write it to `User.email`.
8. **Fallback destination search** in `src/lib/queries.ts` loads all destinations in memory only when the primary Prisma query returns zero rows.
9. **Public read access to cohort chat & polls** — `GET /api/cohorts/[id]/messages` and `GET /api/cohorts/[id]/polls` do not require cohort membership (writes do).
10. **Draft legal documents** — `/terms` and `/privacy` must be reviewed by legal counsel before launch.
11. **Prisma `package.json#prisma` deprecation warning** — valid in Prisma 6, will need `prisma.config.ts` when upgrading to Prisma 7+.

---

## 21. Future Improvements

*These are recommendations, not existing functionality:*

- **Security & Auth**: Add rate limiting (e.g., Redis/Upstash), security headers in `next.config.ts`, email verification + token-based password reset (Resend/Postmark), optional TOTP MFA, server-side `middleware.ts` guards, and upgrade off `next-auth` beta when stable.
- **Identity Verification**: Integrate a dedicated KYC provider (e.g., Stripe Identity, Persona, or DigiLocker), add magic-byte verification and malware scanning, move uploads to encrypted private object storage (S3/R2/GCS) with short-lived signed URLs and automated deletion schedules, and build an RBAC-protected admin review dashboard.
- **Social & Realtime**: Replace 5-second HTTP polling with WebSockets or Server-Sent Events (SSE), gate cohort chat reads to members only, add typing indicators, direct messages, reactions, and traveler connections/reviews.
- **Payments & Bookings**: Add booking intents, split-deposit checkout (Stripe/Razorpay), cancellation/refund tracking, and host payout logic.
- **Performance & Scalability**: Add cursor pagination for destinations/cohorts/messages, PostgreSQL full-text search or `pg_trgm` indexes (removing exact-case `hasSome` fallback), image optimization with a CDN, and read replicas / caching where needed.
- **Testing & CI**: Add Vitest unit tests (`utils.ts`, `validators.ts`), API integration tests against ephemeral Postgres, Playwright E2E tests (including light/dark mode and keyboard accessibility), and GitHub Actions CI running `typecheck`, `lint`, `build`, and tests.
- **Accessibility & UX**: Verify WCAG contrast across all dark/light views in real browsers, add keyboard focus traps inside modals, allow editing/canceling polls and deleting own chat messages, and persist onboarding step progress across reloads.

---

## 22. Contributing

1. Ensure local setup works (`npm install`, `docker compose up -d --wait`, `npm run db:push`, `npm run db:seed`).
2. Create a feature branch from `main`.
3. Keep changes scoped and follow existing conventions (`src/lib/validators.ts` for Zod schemas, `src/app/api/**` for handlers, Tailwind + `dark:` classes for UI).
4. Never commit `.env`, API keys, or uploaded files under `storage/`.
5. Before opening a pull request, run:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
6. Include clear testing notes and screenshots for UI changes (both light and night modes).

---

## 23. License

No `LICENSE` file is currently present in this repository, and `package.json` is marked `"private": true`. All rights are reserved by the project owner unless a license file is added later.
