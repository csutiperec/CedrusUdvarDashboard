# Cedrus Udvar Dashboard

Residents' dashboard for Cedrus Udvar: sign in with Facebook, then book the pool or grill and check the trash rota.

- **Frontend:** Next.js 15 (App Router, TypeScript), plain CSS modules with Apple-style design tokens (light and dark).
- **Backend:** Supabase (Postgres + Auth, Facebook provider).
- **Hosting:** Vercel.

## Project layout

```
src/
  app/
    (dashboard)/        signed-in area (layout with sidebar / tab bar)
      page.tsx          overview
      pool/ grill/ trash/   schedule pages
    login/              Facebook sign-in page
    auth/callback/      OAuth code -> session exchange
    auth/signout/       POST to sign out
    globals.css         design tokens (colours, radii, spacing, type)
  components/
    nav/                sidebar + mobile tab bar, nav items
    ui/                 Card, PageHeader, Avatar, icons
  lib/
    supabase/           client.ts (browser), server.ts (server), middleware.ts (session refresh + route guard)
    auth.ts             requireUser() helper
  middleware.ts         sends signed-out visitors to /login
supabase/migrations/    SQL to run on your Supabase project
```

## Setup

You need three accounts: Supabase, Meta for Developers (Facebook), and Vercel. Do them in this order, because each step needs a URL from the previous one.

### 1. Supabase project

1. Create a project at <https://supabase.com/dashboard>. Region: `eu-central-1` (Frankfurt) is closest to Budapest.
2. **Project Settings → API**: copy the **Project URL** and the **anon / publishable key**.
3. **SQL Editor**: run each file in `supabase/migrations/` in order (`0001_profiles.sql`, then any later ones).
   Or with the Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`.

### 2. Facebook app

1. Go to <https://developers.facebook.com/apps> → **Create app** → use case **Authenticate and request data from users with Facebook Login**.
2. In **Use cases → Facebook Login → Customize**, add the `email` permission (`public_profile` is included by default).
3. In **Facebook Login → Settings**, set **Valid OAuth Redirect URIs** to
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
4. In **App settings → Basic**, copy the **App ID** and **App Secret**. Fill in Privacy Policy URL and app icon; Meta requires them before you can switch the app to **Live**.
5. While the app is in **Development** mode only people added under **App roles** can sign in. Switch to **Live** when residents should use it.

### 3. Connect Facebook to Supabase

1. Supabase → **Authentication → Sign In / Providers → Facebook**: enable it and paste the App ID and App Secret.
2. Supabase → **Authentication → URL Configuration**:
   - **Site URL**: your production URL, e.g. `https://cedrus-udvar.vercel.app`
   - **Redirect URLs**: add
     - `http://localhost:3000/auth/callback`
     - `https://<your-vercel-domain>/auth/callback`
     - `https://*-<your-vercel-team>.vercel.app/auth/callback` (preview deployments)

### 4. Run locally

```bash
cp .env.example .env.local   # fill in the Supabase URL and anon key
npm install
npm run dev                  # http://localhost:3000
```

### 5. Deploy to Vercel

1. <https://vercel.com/new> → import `csutiperec/CedrusUdvarDashboard`. Framework preset: Next.js (auto-detected).
2. **Environment Variables** (Production and Preview):
   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon / publishable key |
   | `NEXT_PUBLIC_SITE_URL` | optional; your production URL. Leave it unset for preview deployments so they redirect back to themselves. |
3. Deploy, then make sure the deployed URL is in Supabase's Redirect URLs (step 3).

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Public anon key; data is protected by Row Level Security |
| `NEXT_PUBLIC_SITE_URL` | no | Base URL for the OAuth redirect; defaults to the current origin |

## Design notes

The UI follows Apple's Human Interface Guidelines: the system font stack (SF Pro on Apple devices), iOS system colours, grouped backgrounds, large titles, translucent sidebar and tab bar, 20px rounded cards, and automatic dark mode. All tokens live in `src/app/globals.css`, so a new page only needs `var(--surface)`, `var(--label)`, `var(--accent)` and friends.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
