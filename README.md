# Ascend

Ascend is a mobile-first accountability and AI life management MVP. It combines goal tracking, streaks, XP, partner pressure, a social feed, and a lightweight AI assistant flow.

## Tech Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Next.js API routes for AI planning and state persistence
- Browser `localStorage` plus a local JSON database at `data/ascend-db.json`

## Project Structure

```txt
app/
  api/ai/suggestions/route.ts  AI suggestion endpoint
  api/state/route.ts           Local JSON database API
  auth/page.tsx                Email and Google-demo auth/profile setup
  dashboard/page.tsx           Main mobile-first app experience
  onboarding/page.tsx          Personalized setup and starter task generation
  settings/page.tsx            Profile, goals, and logout
  globals.css                  Tailwind and global styles
  layout.tsx                   App metadata and shell
components/
  BottomNav.tsx                Mobile navigation
  Button.tsx                   Shared button component
  GoalCard.tsx                 Goal check-in/streak UI
  StatCard.tsx                 Dashboard metric card
lib/
  date.ts                      Date helpers
  store.ts                     Local MVP data store and mutations
  types.ts                     Shared domain types
  utils.ts                     Class and ID helpers
```

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Optional AI setup:

```bash
cp .env.example .env.local
# Add your OPENAI_API_KEY
npm run dev
```

## MVP Notes

- Auth is intentionally implemented as a local MVP flow. The email and Google buttons create a local profile and persist it in `localStorage` and the local JSON database API.
- New users go through onboarding: goal areas, number of goals, wake/start time, and auto-generated starter tasks.
- The app is ready to swap in production services: NextAuth/Auth.js for auth and Prisma + PostgreSQL for persistence.
- Goal completion awards XP, increases streaks, and updates best streaks. Missing a goal resets that goal's streak.
- The dashboard includes a Daily Check-In with progress, end-of-day summary state, and streak urgency warnings.
- The AI assistant uses OpenAI through the Responses API when `OPENAI_API_KEY` is present, then falls back to a deterministic local planner.
- The social feed supports posting and likes locally.
- Dark mode and notification toggles are included and persisted.

## Testing Checklist

1. Visit `/auth`, create a profile with a valid email, and confirm you land on `/onboarding`.
2. Select goal areas, set goal count/start time, and generate starter tasks.
3. On `/dashboard`, complete and miss tasks from Daily Check-In; verify the percentage and streaks update.
4. Click `Plan My Day`; without an API key it should still return a local schedule.
5. Add a task from the Goals tab, refresh the page, and confirm it persists.
6. Visit `/settings`, change your name/goals, save, then confirm the dashboard reflects the update.
7. Use Logout from `/settings`; the next dashboard visit should send you back to `/auth`.

## Production Upgrade Path

1. Add PostgreSQL with Prisma models for users, goals, check-ins, posts, follows, groups, comments, and notifications.
2. Replace local auth with Auth.js email magic links plus Google OAuth.
3. Move streak calculations to server-side scheduled jobs so missed days are enforced reliably.
4. Add web push through a service worker and a notifications table.
5. Connect the AI endpoint to OpenAI with user history, schedule preferences, and recent check-ins as context.
