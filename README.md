# Nest Egg

A playful shared savings tracker for couples. Set goals, log contributions,
watch progress bars fill up with confetti, and earn real "fun money" rewards
(a % of every dollar saved) to spend on yourselves.

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_SYPGCKROkVbaYY9aZlJzmMujZZrF)

## Supabase setup

This app stores all data in Supabase and uses Supabase Auth to gate access
(both partners sign in with their own account, but see the same shared
goals/rewards).

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/schema.sql` in the SQL editor to create the `goals`,
   `contributions`, `reward_spends`, and `reward_settings` tables (with RLS
   policies that allow any authenticated user to read/write the shared data).
3. Copy `.env.local.example` to `.env.local` and fill in your project's URL
   and anon key (Project Settings → API).
4. In Authentication → Providers, enable Email sign-up (password auth is used
   by `/auth/login`).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.
