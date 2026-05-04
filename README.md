# EduTrack AI — Advanced AI-Powered Education Platform

A production-ready Next.js application for AI-powered personalized education, designed for homeschooling, private education, and curriculum-compliant learning environments (e.g., Lehrplan 21).

## 🎯 Features

### Student Portal
- **AI Calibration Matrix** — Onboarding questionnaire that builds a personalized learning profile (Visual/Auditory/Kinesthetic, Burst/Deep Work, Socratic/Direct feedback, Intrinsic/Extrinsic motivation)
- **Pedagogical Baseline Radar Chart** — Visual representation of learner profile
- **Personalized Weekly Timetable** — AI-generated schedule based on profile
- **Subject Modules** — Mathematics, Physics, Languages, etc. with structured content
- **Video + Text Lessons** — Multi-modal content delivery
- **MCQ Assessments** — Auto-graded multiple choice quizzes
- **Handwritten Proof Grading** — Upload photo of handwritten work, AI (GPT-4 Vision) analyzes step-by-step
- **Socratic AI Tutor Chatbot** — Always-available tutor with hint-based teaching
- **Progress Dashboard** — Real-time grade tracking, time spent, competency mapping

### Parent Console
- View child's progress, grades, time logs
- Read AI tutor conversation history
- Weekly/monthly progress reports
- Competency framework completion tracking

### Authority Portal (e.g., Kanton Bern, Education Ministry)
- Curriculum compliance dashboard (Lehrplan 21 mapping)
- Immutable audit log of all activities
- Soft skills + hard skills tracking
- Hours-per-subject breakdown
- Exportable compliance reports

### Admin Panel
- **OpenAI API Key Management** — Configure API keys securely
- User management (students, parents, authorities)
- Curriculum content management
- System analytics

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | Prisma ORM + SQLite (dev) / PostgreSQL (prod) |
| Auth | NextAuth.js |
| AI | OpenAI API (GPT-4 + Vision) |
| Charts | Recharts |
| File Upload | Native Next.js with disk storage |
| Deployment | Vercel + Neon PostgreSQL |

## 📁 Project Structure

```
edutrack-ai/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── (auth)/            # Login, register
│   │   ├── student/           # Student portal
│   │   ├── parent/            # Parent console
│   │   ├── authority/         # Authority portal
│   │   ├── admin/             # Admin panel
│   │   └── api/               # Backend API routes
│   ├── components/            # Reusable UI components
│   ├── lib/                   # Utilities, AI clients, db
│   └── types/                 # TypeScript types
├── public/                    # Static assets
└── package.json
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- npm or pnpm

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your secrets

# 3. Initialize database
npx prisma migrate dev --name init
npx prisma generate

# 4. Seed initial data (optional)
npm run seed

# 5. Start dev server
npm run dev
```

Open http://localhost:3000

### Environment Variables

```env
# Database
DATABASE_URL="file:./dev.db"

# Auth
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI (can also be added via Admin Panel)
OPENAI_API_KEY="sk-..."
```

### Default Login Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@edutrack.ai | admin123 |
| Student | student@edutrack.ai | student123 |
| Parent | parent@edutrack.ai | parent123 |
| Authority | authority@edutrack.ai | authority123 |

## 🔐 Security Notes

- API keys stored encrypted in database, accessed only server-side
- Role-based access control (RBAC) enforced on all routes
- Audit logs are append-only (immutable ledger pattern)
- File uploads validated and sandboxed

## 📝 License

Proprietary — All rights reserved.
