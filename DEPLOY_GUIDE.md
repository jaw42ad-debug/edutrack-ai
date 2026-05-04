# 🚀 EduTrack AI - Quick Deployment Guide

## ⚠️ Pehle Padhein

Ye file **clean version** hai jo deployment ke liye ready hai:
- ✅ `node_modules` removed (Vercel automatically install karega)
- ✅ `.env` file removed (sensitive data)
- ✅ `.next` build folder removed
- ✅ Prisma schema updated to **PostgreSQL** (production ke liye)
- ✅ Local SQLite database (`dev.db`) removed
- ✅ Build script Vercel ke liye optimized

---

## 📋 Step-by-Step Guide

### STEP 1: Github Pe Repository Banayein

1. https://github.com pe login karein
2. Top-right "+" icon → **"New repository"**
3. Settings:
   - **Repository name:** `edutrack-ai`
   - **Visibility:** Public (ya Private)
   - ⚠️ **"Add a README file"** ko **CHECK NA karein**
   - **.gitignore:** None
   - **License:** None
4. **"Create repository"** click karein
5. Page khulne pe URL copy karein, jaisa:
   ```
   https://github.com/aapka-username/edutrack-ai.git
   ```

---

### STEP 2: Code Push Karein

Folder ke andar **right-click** → **"Open Git Bash here"** (ya File Explorer ka address bar saaf kar ke `cmd` likhein, phir `bash` chalayein).

Phir ye commands ek-ek kar ke chalayein:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/AAPKA-USERNAME/edutrack-ai.git
git push -u origin main
```

⚠️ Last command mein `AAPKA-USERNAME` ki jagah apna GitHub username likhein.

**Push karte waqt:**
- Browser khulega → GitHub login karein
- Ya Personal Access Token mangega → GitHub Settings → Developer settings → Personal access tokens → Generate new token (classic) → `repo` scope check → Token copy → Git Bash mein paste

---

### STEP 3: Database Setup (Neon - FREE PostgreSQL)

1. https://neon.tech pe jayein
2. **"Sign up with GitHub"** click karein
3. Project banayein:
   - Name: `edutrack-ai`
   - Database: `edutrack`
   - Region: koi bhi
4. **"Connection string"** copy karein, jaisi:
   ```
   postgresql://username:password@ep-xxx.neon.tech/edutrack?sslmode=require
   ```

---

### STEP 4: Vercel Pe Deploy Karein

1. https://vercel.com pe jayein
2. **"Continue with GitHub"** click karein
3. Dashboard pe **"Add New..." → "Project"**
4. **`edutrack-ai`** repo ke saamne **"Import"** click karein

5. **Configure Project** screen pe:
   - **Framework Preset:** Next.js (auto-detect)
   - **Build Command:** Default rakhein (already configured)

6. **Environment Variables** add karein (4 variables):

| Name | Value |
|------|-------|
| `DATABASE_URL` | Neon connection string (Step 3 wala) |
| `NEXTAUTH_SECRET` | Long random string (neeche dekhein kaise banayein) |
| `NEXTAUTH_URL` | `https://placeholder.vercel.app` (baad mein update karenge) |
| `OPENAI_API_KEY` | Aapki OpenAI API key |

**NEXTAUTH_SECRET kaise banayein:**
- https://generate-secret.vercel.app/32 — yahan ja kar refresh karein, jo string aaye copy kar lein

7. **"Deploy"** click karein

---

### STEP 5: Post-Deployment

#### 5.1 NEXTAUTH_URL Update Karein

Deployment ho jaye to ek URL milega, jaisa:
```
https://edutrack-ai-xyz.vercel.app
```

1. Vercel project → **Settings** → **Environment Variables**
2. `NEXTAUTH_URL` ko **edit** karein
3. Apna actual URL paste karein
4. **Deployments** tab → latest deployment → **Redeploy**

#### 5.2 Database Seed Karein (Default users banane ke liye)

Local pe ye karein:
1. Apne edutrack-ai folder mein `.env` file banayein:
   ```
   DATABASE_URL="aapki-neon-connection-string"
   ```

2. Git Bash mein:
   ```bash
   npm install
   npm run seed
   ```

Ye default users banayega:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@edutrack.ai | admin123 |
| Student | student@edutrack.ai | student123 |
| Parent | parent@edutrack.ai | parent123 |
| Authority | authority@edutrack.ai | authority123 |

---

## 🎉 Done!

Ab aapki website live hogi:
```
https://edutrack-ai-xyz.vercel.app
```

---

## 🆘 Issues?

- **Build fail:** Vercel ke "Build Logs" check karein - aksar `DATABASE_URL` galat hota hai
- **Login nahi ho raha:** `NEXTAUTH_URL` actual URL hona chahiye, `NEXTAUTH_SECRET` set ho
- **AI features fail:** `OPENAI_API_KEY` valid hai? Credit hai?
- **Push fail:** Personal Access Token (PAT) banayein with `repo` scope

Allah hafiz, kaamiyabi ho! 🚀
