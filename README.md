# 🎓 Campus Verified: Technical Talent Infrastructure

An automated, evidence-based project submission and verification engine designed to audit, evaluate, and authenticate student software engineering projects.

---

## 🎯 The Problem Statement

In academic and technical recruiting environments, project verification faces major bottlenecks:

1. **Unverified Claims & Resume Inflation:** Students often claim complex projects on resumes or portfolios that lack public source code, working live links, or proof of ownership.
2. **Manual Faculty Auditing Burden:** Professors and reviewers waste significant time manually checking whether submitted links exist, code builds, or hosting deployments are active.
3. **Lack of Technical Quality Benchmarks:** Static links don't explain *how complex* or *how complete* a student project actually is without extensive manual code review.

---

## 💡 How We Solved It

We engineered **Campus Verified**, an end-to-end automated verification pipeline that replaces self-reported claims with cryptographic-style **Verification Passports**.

Instead of manual reviews, our system runs an automated **6-Layer Background Radar Audit**:

* **Domain Authority Guard:** Verifies the user belongs to an accredited institution (`@college.edu`).
* **Source Code Ownership Audit:** Calls the GitHub REST API to verify repository availability and status code 200.
* **Active Host Ping:** Executes an automated HTTP GET request with a 4-second timeout to ensure the live application is hosted and reachable (HTTP 200/301/302).
* **AI-Powered Code & Scope Analysis:** Utilizes Google's **Gemini 1.5 Flash AI** to evaluate project scope, analyze the tech stack, generate an executive summary, and calculate a 0–100 **Readiness Score**.
* **Immutable Database Storage:** Persists clean project records and evidence logs directly to a Supabase PostgreSQL database.
* **Interactive Proof UI:** Displays live radar scan animations, real-time step status indicators, and confetti visual feedback on successful verification.

---

## 📑 Step-by-Step Implementation Process

Here is the exact step-by-step breakdown of how the platform was engineered and built from scratch:

### Step 1: Project Architecture & Environment Initialization
* Initialized a **Next.js 14+** application using App Router, TypeScript, and Tailwind CSS.
* Configured central environment keys inside `.env.local` for secure server-side execution:
  * `NEXT_PUBLIC_SUPABASE_URL`
  * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  * `GEMINI_API_KEY`

### Step 2: Database Schema & Infrastructure Setup
* Provisioned a PostgreSQL instance on **Supabase**.
* Authored and executed SQL migration scripts to construct the `projects` table for storing verified submissions, tech stacks, readiness scores, and AI summaries.

### Step 3: Database Client Configuration (`lib/supabase.ts`)
* Built a lightweight client helper using `@supabase/supabase-js` to safely manage database operations between Next.js Server Actions and Supabase.

### Step 4: Engineering the 6-Layer Verification Pipeline (`app/actions/verify.ts`)
* Created a Next.js **Server Action** (`verifyAndSubmitProject`) that executes sequential checks:
  1. **SSO Domain Check:** Validates student email format against allowed institutional domains.
  2. **GitHub API Ping:** Programmatically extracts repo metadata from `api.github.com/repos/{owner}/{repo}`.
  3. **Live URL Health Check:** Uses `fetch` with `AbortSignal.timeout(4000)` to ping live deployments.
  4. **Gemini AI Integration:** Instantiated `@google/genai` with `gemini-1.5-flash` to return structured JSON containing an executive project summary and a technical completeness score.
  5. **Persistence Layer:** Inserts verified results into Supabase PostgreSQL.

### Step 5: Interactive Radar Scanner Frontend (`RadarModal.tsx`)
* Built a responsive modal UI featuring real-time visual step indicators (`SSO Check` $\rightarrow$ `GitHub Repo` $\rightarrow$ `Live Ping` $\rightarrow$ `AI Analysis`).
* Integrated `canvas-confetti` to trigger celebratory visual feedback upon successful passport creation.

### Step 6: Database Seeding & Testing
* Created SQL seed scripts with realistic engineering project data (e.g., Asset Intelligence Automation Framework, AI Code Auditor) to test live grid renders.

### Step 7: Version Control & Deployment Roadmap
* Configured `.gitignore` to protect sensitive API credentials.
* Linked local Git environment to GitHub repository and prepared deployment pipelines for Vercel.

---

## 🛠️ Tech Stack

* **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS, Framer Motion, Canvas Confetti
* **Backend:** Next.js Server Actions, Node.js
* **AI Model:** Google Gemini AI (`@google/genai` - `gemini-1.5-flash`)
* **Database:** Supabase (PostgreSQL)
* **API Integrations:** GitHub REST API, Custom Fetch Ping Engine
