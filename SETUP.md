# 🚀 EduTrack AI — Setup Guide (Step by Step)

This guide walks you through running EduTrack AI on your local machine. No prior Next.js experience required, but you should be comfortable with a terminal.

---

## 📋 Prerequisites

Before you start, install:

### 1. Node.js 18 or newer
- Windows / Mac: Download from [nodejs.org](https://nodejs.org/) (pick LTS version)
- Verify: open a terminal and run `node --version` — should show v18 or higher.

### 2. A code editor
- [Visual Studio Code](https://code.visualstudio.com/) is recommended.

### 3. (Optional) An OpenAI API key
- Sign up at [platform.openai.com](https://platform.openai.com)
- Create a new key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- The key looks like `sk-proj-...`
- You can add this later through the admin panel — the app works without it but AI features will be disabled.

---

## 🛠 Setup Steps

### Step 1: Extract the project
Unzip `edutrack-ai.zip` into a folder you'll remember (e.g. `~/projects/edutrack-ai`).

### Step 2: Open a terminal in that folder
In VS Code: `File > Open Folder…` → select the folder → open the integrated terminal (`Ctrl + ` ` or `View > Terminal`).

### Step 3: Install dependencies
```bash
npm install
```
This downloads all required packages. Takes 1–3 minutes the first time.

### Step 4: Configure environment variables
Copy the example file:

**Mac / Linux:**
```bash
cp .env.example .env.local
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env.local
```

Open `.env.local` in your editor and update:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="any-random-string-at-least-32-characters-long"
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY=""
ENCRYPTION_KEY="any-32-character-encryption-key!!"
```

> ⚠️ **NEXTAUTH_SECRET** should be unique and long. You can generate one by running `openssl rand -base64 32` in a terminal, or just type a long random string.

### Step 5: Initialize the database
```bash
npx prisma migrate dev --name init
```
This creates the SQLite database file at `prisma/dev.db`. You should see "Your database is now in sync with your schema."

### Step 6: Seed demo data
```bash
npm run seed
```
This creates demo users, subjects, modules, and assessments.

You'll see this output:
```
📋 Login credentials:
  Admin:     admin@edutrack.ai     / admin123
  Student:   student@edutrack.ai   / student123
  Parent:    parent@edutrack.ai    / parent123
  Authority: authority@edutrack.ai / authority123
```

### Step 7: Start the development server
```bash
npm run dev
```

You should see:
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
- Ready in 3.2s
```

### Step 8: Open in browser
Visit **[http://localhost:3000](http://localhost:3000)**

---

## 🔑 First Steps After Login

### As Admin (admin@edutrack.ai / admin123):
1. Go to **Admin Panel → API Keys**
2. Paste your OpenAI API key, click **Save key**
3. Click **Test connection** — you should see a green ✓ message

### As Student (student@edutrack.ai / student123):
- The demo student is already calibrated.
- Try **Subjects → Mathematics → Quadratics: Intro & Vertex**
- Take the MCQ quiz, then try the **Cognitive Proof** — solve the problem on paper, take a photo, upload it.
- Open the **AI Tutor** chat anywhere.

### As Parent (parent@edutrack.ai / parent123):
- Linked to demo student. View their progress, profile, and recent activity.

### As Authority (authority@edutrack.ai / authority123):
- See the list of monitored students.
- Click any student to see full audit log, competency mapping, hours per subject, methodology breakdown.
- Visit **Audit Log** to verify the cryptographic chain.

---

## 🎯 Common Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start dev server (with hot reload) |
| `npm run build` | Build for production |
| `npm start` | Run production build |
| `npm run seed` | Re-seed demo data |
| `npx prisma studio` | Open database browser GUI |
| `npx prisma migrate reset` | ⚠️ Wipe DB and re-seed |

---

## 🚨 Troubleshooting

### "Cannot find module '@prisma/client'"
Run: `npx prisma generate`

### "Database is locked" or migration errors
Delete `prisma/dev.db` and run `npx prisma migrate dev --name init` again.

### Port 3000 in use
Run on a different port: `npm run dev -- -p 3001`

### OpenAI API errors
- Check the key is correct (starts with `sk-`)
- Check you have billing set up at platform.openai.com
- Use **Test connection** button in admin panel

### "Hydration" warnings in console
These are usually harmless during dev. Check for missing `"use client"` directives if real errors.

---

## 📦 Going to Production

When ready to deploy:

### Database: switch to PostgreSQL
1. Set up a free Postgres at [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com)
2. Update `DATABASE_URL` in `.env.local` to the Postgres connection string
3. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`
4. Run `npx prisma migrate dev --name init`

### Hosting: deploy to Vercel
1. Push code to GitHub
2. Sign up at [vercel.com](https://vercel.com), import the repo
3. Add environment variables in Vercel dashboard
4. Deploy

### Important production checklist
- [ ] Strong `NEXTAUTH_SECRET` (32+ random chars)
- [ ] Strong `ENCRYPTION_KEY` (exactly 32 chars)
- [ ] Postgres database (not SQLite)
- [ ] Set `NEXTAUTH_URL` to your real domain
- [ ] Configure rate limiting on AI endpoints
- [ ] Set up file upload to S3 / Cloudflare R2 (currently uses base64 in memory)
- [ ] Add error monitoring (Sentry)
- [ ] Review GDPR / Swiss DPA compliance for data storage

---

## 📚 Project Structure Overview

```
edutrack-ai/
├── prisma/
│   ├── schema.prisma          ← Database models (15+ tables)
│   └── seed.ts                ← Demo data seeder
├── src/
│   ├── app/                   ← Next.js pages and API routes
│   │   ├── student/           ← Student portal (dashboard, modules, chat)
│   │   ├── parent/            ← Parent console
│   │   ├── authority/         ← Behörden Portal
│   │   ├── admin/             ← Admin panel
│   │   └── api/               ← All backend endpoints
│   ├── components/
│   │   ├── ui/                ← Buttons, cards, inputs (shadcn-style)
│   │   ├── layout/            ← Sidebar, navigation
│   │   └── charts/            ← Radar, bar, pie charts
│   ├── lib/
│   │   ├── prisma.ts          ← Database client
│   │   ├── auth.ts            ← NextAuth config
│   │   ├── crypto.ts          ← Encryption + hash chaining
│   │   ├── audit.ts           ← Immutable activity log
│   │   ├── openai.ts          ← OpenAI client (uses admin key)
│   │   ├── ai-prompts.ts      ← Tutor + grading prompts
│   │   └── utils.ts           ← Helpers
│   └── middleware.ts          ← Route protection by role
├── package.json
└── .env.local                 ← Your secrets (don't commit!)
```

---

## 🎨 Customization Tips

### Add new subjects/modules
Edit `prisma/seed.ts`, add entries, run `npm run seed` (or use Prisma Studio).

### Change the color scheme
Edit `src/app/globals.css` — modify the `--accent`, `--primary` HSL values.

### Adjust AI tutor behavior
Edit `src/lib/ai-prompts.ts` — change `buildTutorSystemPrompt`.

### Change Vision AI grading rubric
Edit `buildVisionGradingPrompt` in the same file.

### Add new competencies
Edit `competenciesData` in `prisma/seed.ts`.

---

## 💡 What's Included vs. What's Next

### ✅ Implemented
- Full auth system (4 roles)
- AI calibration matrix & pedagogical baseline
- Personalized weekly timetable
- Module browsing with content
- MCQ assessments with auto-grading
- Handwritten work upload + Vision AI grading
- Socratic AI tutor chatbot (per-module + global)
- Parent dashboard
- Authority compliance portal
- Cryptographically chained audit log
- Encrypted API key storage
- Admin panel with model configuration

### 🔮 Next Steps for Production
- Email verification + password reset
- File uploads to S3 (currently base64 in memory)
- Rich text editor for module content
- Teacher portal for content creation
- Mobile app (React Native using same API)
- Multi-language support (German, French, Italian)
- Stripe billing integration
- More extensive Lehrplan 21 competency database
- Advanced analytics for authorities

---

## 🤝 Need Help?

- Next.js docs: https://nextjs.org/docs
- Prisma docs: https://www.prisma.io/docs
- NextAuth docs: https://next-auth.js.org
- Tailwind docs: https://tailwindcss.com/docs

Happy building! 🎓
