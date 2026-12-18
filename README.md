# StudyBuddy

A web app for UNSW students to find study groups by course, and people who study the way they do.

Built with Next.js, TypeScript, Tailwind and Supabase (auth, Postgres, storage, realtime).

## What it does

- Sign up and fill in a profile: degree, courses, how you like to study, photos and prompts
- Create or join study groups, in person or online, with optional approval to join
- Get notified when people join, leave or message you
- Find people by name or course, and keep your profile public or private
- Study twin: once a day, get matched with the person whose study style is closest to yours
- Friends, chat with photos, read receipts and typing, and blocking

## Running it

Create a `.env.local` with:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Then:

```
npm install
npm run dev
```

The database is set up with the SQL files, run in the Supabase SQL editor.
