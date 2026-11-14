# DayForge – Smart Habit & Productivity Tracker

🌐 **Live Website:** [Open DayForge](https://dayforge-drab.vercel.app)

💻 **GitHub Repository:** [View Source Code](https://github.com/Muklish077/DayForge)

---

DayForge is a smart habit and productivity tracking platform designed to help users organize their daily activities, build consistent habits, and track their progress.



## Architecture

- **React + TypeScript + Vite** for the application.
- **Supabase Auth** for registration, email verification, login, password reset, and sessions.
- **IndexedDB** for habits, completion logs, reflections, and local profile data.
- **LocalStorage** for small interface preferences such as theme.
- **Recharts** for productivity charts.

**Privacy model:** Supabase is used for authentication only. Habit data, reflections, and productivity records stay in the current browser profile on the current device. There is no automatic cloud backup or cross-device synchronization.

## Features

- Email verification and protected routes.
- Habit creation, editing, pausing, and deletion.
- Daily completion check-ins and weekly view.
- Progress analytics and streaks.
- Daily reflections and Comeback Mode messaging.
- JSON export/import and local-data deletion.
- Responsive layout for desktop and mobile.

## Requirements

- Node.js 20 or later recommended.
- npm.
- A Supabase project.

## Installation

```bash
npm install
cp .env.example .env
```

Open `.env` and add your Supabase project URL and publishable/anon key:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Then start the app:

```bash
npm run dev
```

## Supabase setup

1. Create a project in Supabase.
2. Open **Project Settings → API** and copy the Project URL and publishable/anon key into `.env`.
3. Open **Authentication → Providers → Email** and make sure Email is enabled.
4. Enable email confirmations.
5. Open **Authentication → URL Configuration**.
6. Set the Site URL to your local development URL while testing (for example `http://localhost:5173`).
7. Add these Redirect URLs:
   - `http://localhost:5173/auth/callback`
   - `http://localhost:5173/reset-password`
8. For production, add your deployed Vercel domain and its matching callback/reset URLs.
9. Configure an email provider in Supabase if required for reliable delivery.

Supabase email templates and rate limits are controlled in your Supabase project. Never put the service-role key in this frontend project.

## Local data behavior

IndexedDB records are scoped by the authenticated Supabase user UUID. Switching accounts in the same browser does not display another account's records. Logging out preserves local records. Users can export JSON backups from Settings and import them while logged in to the same account.

Important limitations:
- Data does not sync to another device or browser profile.
- Clearing browser/site data may remove records permanently if no backup exists.
- Other people with access to the same browser profile may be able to access its local records.
- JSON backups are downloaded to the user's device and are not uploaded automatically.

## Build

```bash
npm run typecheck
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this project to a GitHub repository.
2. Import the repository into Vercel.
3. Set the build command to `npm run build` and output directory to `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables.
5. Add your Vercel domain and the callback/reset URLs in Supabase Authentication URL Configuration.
6. Redeploy after changing environment variables.

## Project structure

```text
src/
  components/   Shared layout, route guard, reusable components
  context/      Authentication context
  pages/        Public and authenticated pages
  services/     Supabase and IndexedDB services
  types/        Shared TypeScript types
  utils/        Date, calculation, and backup helpers
```

## Known implementation notes

- Email verification confirms access to an email inbox; it does not verify real-world identity.
- Optional CAPTCHA such as Cloudflare Turnstile is not enabled by default; configure it in Supabase or an appropriate server-side flow if needed.
- Streaks currently count consecutive calendar days with at least one completed habit. This rule is shown in Analytics.
- Weekly habits are treated as a once-per-week goal in the dashboard. Weekly summary counts their completion during the current Monday–Sunday week.

## Future scope

- Optional encrypted user-controlled backup files.
- Installable PWA support.
- More detailed goal planning.
- Optional sync architecture only if the privacy and storage requirements change.
