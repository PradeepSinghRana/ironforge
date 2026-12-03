# IronForge — Gym Store

Next.js · TypeScript · Tailwind CSS · shadcn/ui · Framer Motion (motion) · Recharts · Node.js · Supabase (PostgreSQL) · Vercel

## Setup
1. `npm install`
2. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
3. Create `.env.local` with:
   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
   SUPABASE_SECRET_KEY, ADMIN_USER, ADMIN_PASSWORD
4. `npm run dev` → http://localhost:3000 (dashboard at /admin)

## Deploy
Push to GitHub, import the repo at vercel.com/new, add the same environment variables, deploy.
