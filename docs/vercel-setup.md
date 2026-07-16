# Vercel Project Deployment Setup

This document provides setup instructions for deploying the ArenaOS monorepo applications to Vercel.

## 1. Projects Structure
The ArenaOS repository is a monorepo consisting of:
- **`apps/admin`** - Admin Panel (Next.js)
- **`apps/fan`** - Fan Portal (Next.js)
- **`packages/db`** - Shared Database Layer

Deploy `apps/admin` and `apps/fan` as **two separate projects** in your Vercel Dashboard.

---

## 2. Vercel Project Settings

For **both** the Admin and Fan projects, apply the following project configurations:

### 2.1. General Settings
- **Framework Preset:** Next.js
- **Root Directory:**
  - For Admin: `apps/admin`
  - For Fan: `apps/fan`

### 2.2. Git Configuration & Outside Imports
Because both projects rely on workspace packages located in `packages/*` outside the root directories, you **must enable outside-directory imports**:
1. Go to **Project Settings** > **Git**.
2. Scroll to the **Git LFS and Monorepos** or **Build Step** settings.
3. Enable the setting:
   **"Include source files outside of the Root Directory in the Build Step"** (or configure workspace/monorepo build settings on Vercel).

### 2.3. Ignored Build Step (Skip Unnecessary Builds)
To save Vercel build time and billing costs, configure Vercel to only trigger builds when relevant changes are made to the application itself or the shared packages:
1. Go to **Project Settings** > **Git**.
2. Scroll down to the **Ignored Build Step** section.
3. Select **Custom** command.
4. Set the command:
   - For **Admin**:
     ```bash
     bash ../../scripts/vercel-ignore.sh admin
     ```
   - For **Fan**:
     ```bash
     bash ../../scripts/vercel-ignore.sh fan
     ```

---

## 3. Environment Variables

Configure the following environment variables in the Vercel Dashboard for each project:

| Variable Name | Value / Format | Purpose |
|---|---|---|
| `DATABASE_URL` | `postgresql://...neon.tech:6543/dbname` | Transaction-pooled Neon Postgres connection URL (Port 6543) |
| `DATABASE_READONLY_URL` | `postgresql://...neon.tech:6543/dbname` | (Optional) Read-only pooler URL |
| `DB_POOL_MAX` | `1` | Serverless safety cap. Must be set to `1` on serverless endpoints. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_test_...` | Clerk authentication public key |
| `CLERK_SECRET_KEY` | `sk_test_...` | Clerk authentication secret key |
