# DayForge — Smart Habit & Productivity Tracker

DayForge is a responsive habit and productivity tracker for students and individuals who want to build routines, reflect on their days, and understand their progress.

## Architecture

- **React + TypeScript + Vite** for the application.
- **Neon Managed Better Auth** for registration, email verification codes, login, password reset codes, and sessions.
- **IndexedDB** for habits, completion logs, reflections, and local profile data.
- **LocalStorage** for small interface preferences such as theme.
- **Recharts** for productivity charts.

**Privacy model:** Neon is used for authentication only. Habit data, reflections, and productivity records stay in the current browser profile on the current device. There is no automatic cloud backup or cross-device synchronization.

## Features

- Email verification and protected routes.
- Habit creation, editing, pausing, and deletion.
- Daily completion check-ins and weekly view.
- Progress analytics and streaks.
- Daily reflections and Comeback Mode messaging.
- JSON export/import and local-data deletion.
- Responsive layout for desktop and mobile.

## Requirements

- Node.js 20.19+ or a supported newer LTS recommended.
- npm.
- A Neon project with Managed Better Auth enabled.

## Installation

```bash
npm install
cp .env.example .env
```

Open `.env` and paste your Neon Auth Base URL (not the PostgreSQL connection string):

```env
VITE_NEON_AUTH_URL=https://YOUR_AUTH_HOST.neonauth.REGION.aws.neon.tech/neondb/auth
```

Then start the app:

```bash
npm run dev
```

## Neon setup

1. Create a Neon project in https://console.neon.tech/.
2. Enable Better Auth on the branch you intend to use.
3. Copy the Auth Base URL from Settings → Better Auth → Project Info to your local `.env`.
4. Enable email/password sign-up and sign-in. Enable Verify at Sign-up and select verification code (OTP) as the method. Ensure email verification and password reset codes are enabled.
5. In the trusted domains configuration, add the exact production Vercel origin and allow localhost for development (e.g. http://localhost:5173).
6. Configure a dedicated SMTP provider for reliable production email delivery. Shared SMTP is intended for development and may have delivery restrictions.
7. Optionally enable revoking existing sessions on password reset.
8. Register a fresh test account, verify the OTP, log in, reload, log out, and test password reset. Then test habit creation and persistence.

Do not expose a Neon database connection string, database password, or management API key in a Vite frontend.

**Migration warning:** Existing Supabase password accounts and user IDs do not transfer automatically. Restore the old Supabase app and export important data from Settings before switching. The old backup's account ID will not match a new Neon ID; migrating an old backup needs a separate, explicit owner-authorized migration. Do not clear site/browser storage. This code intentionally keeps existing account-bound backup checks intact.

## Local data behavior

IndexedDB records are scoped by the authenticated Neon user ID. Switching accounts in the same browser does not display another account's records. Logging out preserves local records. Users can export JSON backups from Settings and import them while logged in to the same account.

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
4. Add `VITE_NEON_AUTH_URL` in Vercel Environment Variables, with the Auth Base URL. Remove the old Supabase environment variables after backup and cutover.
5. Add your exact Vercel origin in Neon trusted domains.
6. Redeploy after changing environment variables.

## Project structure

```text
src/
  components/   Shared layout, route guard, reusable components
  context/      Authentication context
  pages/        Public and authenticated pages
  services/     Neon Auth and IndexedDB services
  types/        Shared TypeScript types
  utils/        Date, calculation, and backup helpers
```

## Known implementation notes

- Email verification confirms access to an email inbox; it does not verify real-world identity.
- Optional CAPTCHA such as Cloudflare Turnstile is not enabled by default; configure an appropriate server-side flow if needed.
- Streaks currently count consecutive calendar days with at least one completed habit. This rule is shown in Analytics.
- Weekly habits are treated as a once-per-week goal in the dashboard. Weekly summary counts their completion during the current Monday–Sunday week.

## Future scope

- Optional encrypted user-controlled backup files.
- Installable PWA support.
- More detailed goal planning.
- Optional sync architecture only if the privacy and storage requirements change.
