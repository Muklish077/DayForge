# DayForge — Smart Habit & Productivity Tracker

[**Visit Live Site**](https://dayforge-drab.vercel.app) · [**View Source Code**](https://github.com/Muklish077/DayForge)

## About my project

I made DayForge for my college project. The idea was simple. If I set a goal to practise Java every day, I want to see how many days I actually did it by the end of the week.

In DayForge, I can add “Practise Java” as a daily habit and “Solve one coding challenge” as a weekly habit. After I finish, I mark it as done. The weekly view shows me the days I missed, and I can write a short note about what I learned or where I got stuck.

## What you can do

- Add, edit, pause or delete a habit.
- Check your progress from Monday to Sunday.
- View your streak and progress charts. A day counts towards your streak if you complete at least one habit.
- Write a daily reflection and read your previous entries.
- Switch between light and dark mode.
- Export your data as a JSON file and import it again using the same account.

## How I built it

I used React and TypeScript for the website, Vite to run and build it, and Recharts for the progress charts. I deployed it on Vercel.

I originally used Supabase for login and later switched to Neon Better Auth. It handles sign-up, login, email verification and password resets. I used IndexedDB to save habits, completion history, reflections and profile details in the browser. I used localStorage to remember the theme.

**One limitation** is that your habits don’t sync automatically. If you log in on your phone, you won’t see the habits you added on your laptop. To move them, go to **Settings → Export JSON** on your laptop, then import the file on your phone using the same account. Make a backup before clearing your browser data.

If you used the older Supabase version, you’ll need to register again. The new account has a different ID, so the current importer can’t restore your old backup directly. Keep the backup and your original browser data.

## How to run DayForge locally

You’ll need Node.js 20.19 or later, npm and a [Neon account](https://console.neon.tech/).

### 1. Download the project and install the packages

```bash
git clone https://github.com/Muklish077/DayForge.git
cd DayForge
npm install
cp .env.example .env
```

### 2. Set up login

1. Open your Neon project and enable **Better Auth**.
2. Turn on email sign-up, email sign-in and **Verify at Sign-up**.
3. Select **Verification code** and enable **Allow Localhost** for local testing.
4. Copy the **Auth URL** from **Settings → Better Auth → Project Info**.

Open the `.env` file in the project folder and replace the placeholder below with your Auth URL.

```env
VITE_NEON_AUTH_URL=YOUR_NEON_AUTH_URL
```

Keep your database password, PostgreSQL connection string and private API keys out of this file. Vite exposes variables starting with `VITE_` to the browser.

### 3. Start the app

```bash
npm run dev
```

Open the local address shown in the terminal, usually [http://localhost:5173](http://localhost:5173). Create an account, enter the code sent to your email and log in. Try adding a habit and refreshing the page to check that it stays saved.

## How to build and preview the app

```bash
npm run typecheck
npm run build
npm run preview
```

## Deploying on Vercel

1. Import your GitHub repository into Vercel.
2. Use `npm run build` as the build command and `dist` as the output folder.
3. Add `VITE_NEON_AUTH_URL` under **Environment Variables** and deploy. If you change the value later, redeploy the app.
4. Add your live site to **Trusted domains** in Neon. For DayForge, I use `https://dayforge-drab.vercel.app`. Leave out the final slash and any page path like `/register`.
5. Set up a dedicated email provider for production and test both verification and password reset codes.

## What I’d like to add next

I’d like to make DayForge installable on a phone and add an option to sync habits across devices. I’d also like to add encrypted backups and let users break larger goals into smaller tasks.
