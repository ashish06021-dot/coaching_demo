# Coaching Demo — Coaching Management & Learning Platform (Classes 1–12)

A full-stack, mobile-first PWA & desktop web application built for **Classes 1 to 12** across **NCERT / CBSE** and **Bihar School Examination Board (BSEB)**, including **Science, Commerce, and Arts / Humanities** streams (`History`, `Geography`, `Political Science`, `Economics`, `Sociology`, `Psychology`, `Philosophy`, `Hindi`, `English`).

---

## Key Capabilities
- **3 Role-Isolated Panels Connected to One Real-Time SQLite Database + SSE Sync:**
  - **Teacher / Admin Panel:** Institute KPIs, Teacher management & attendance, Student registration (with photo & parent linking), Daily Timetable (auto-notifies students & parents), Attendance register (auto-notifies parents on absence), Editable Syllabus CMS (`Board → Class → Subject → Chapter → Topic → Notes → Questions → Tests`), PDF Library & PYQ uploads, Study Planner, Homework review, Online/Descriptive Exam creation & grading, Admin-only Fee Management + PDF Receipts, **Limited 10-Open Client Demo Link Generator (`/demo/<code>`)**, Direct & Batch Announcements, JSON/SQLite Backups.
  - **Student Panel:** My Classes, Subjects, Complete Syllabus progress tracker, NCERT & BSEB Digital Library (11 categories, inline PDF viewer + Download), PYQ Vault (year/board/solved filters + PDF download), Daily Study Planner, Homework submissions, Online MCQ & Descriptive Tests, Competitive Exam Zone (`Mathematics`, `Reasoning`, `GK / Bihar GK`, `English`, `Hindi` + Leaderboard), Bilingual AI Doubt Mentor & Step-by-Step Math Solver.
  - **Parent Panel:** Multi-child switcher strictly isolated to linked children, Monthly Attendance (`Conducted`, `Attended`, `Missed`, `%`, subject breakdown), Subject-wise progress, Homework status, Test marks, Upcoming exams, Daily schedule, Announcements, Fee Payment History + PDF Receipt Download, Direct Teacher Messaging, and Real-Time Notifications.

---

## Running Locally (Clone or Download ZIP)
1. **Download or Clone:**
   - Download ZIP from GitHub (**Code → Download ZIP** and extract) OR run:
     ```bash
     git clone https://github.com/ashish06021-dot/coaching_demo.git
     cd coaching_demo
     ```
2. **Install & Run:**
   ```bash
   npm install
   npm run dev
   ```
   *(On Windows, you can also double-click `Coaching_Demo_Desktop.bat` after extraction — it automatically installs dependencies, builds, starts the server, and opens the desktop window.)*
- **Frontend UI:** `http://localhost:5173` (or `http://localhost:4000` in standalone/desktop mode)
- **Backend API & SQLite Database:** `http://localhost:4000` (`data/coaching.db`, auto-seeded with Classes 1–12 CBSE & BSEB syllabus, sample PDFs, PYQs, and demo accounts on first launch)
- **Supabase / PostgreSQL Cloud Schema:** See [supabase/schema.sql](./supabase/schema.sql)

---

## Deploy a 24/7 Live Link for Clients (Render / Railway)
1. **Render.com (Free Blueprint):**
   - Sign in at [render.com](https://render.com) with GitHub → **New + → Blueprint** (or **Web Service**) → select `ashish06021-dot/coaching_demo`.
   - `render.yaml` automatically sets **Node `22.14.0`**, runs `npm install --include=dev && npm run build`, and starts `npm start`.
   - Once deployed, share the generated `https://coaching-demo.onrender.com` URL directly with your client!
2. **Railway:**
   - Sign in at [railway.app](https://railway.app) → **Deploy from GitHub repo** → select `ashish06021-dot/coaching_demo` → generate domain.

---

## Verified Demo Accounts
- **Admin (Full Access + Fees + Demo Links):** `admin@vidyaverse.in` / `Admin@123`
- **Teacher (Academic):** `anand@vidyaverse.in` / `Teacher@123`
- **Student (Class 10 CBSE):** `aarav@vidyaverse.in` / `Student@123`
- **Student (Class 12 BSEB Science):** `ananya@vidyaverse.in` / `Student@123`
- **Student (Class 12 CBSE Arts):** `rohan@vidyaverse.in` / `Student@123`
- **Parent (Aarav & Diya):** `rajesh.parent@vidyaverse.in` / `Parent@123`
- **Parent (Ananya):** `sunita.parent@vidyaverse.in` / `Parent@123`

---

## Client Demo Links (Max 10 Opens Per Link)
1. Sign in directly as **Admin** (`admin@vidyaverse.in` / `Admin@123`).
2. Open **Demo Links (10x)** from the Overview or Sidebar.
3. Click **Generate Link** (default `Max Opens = 10`) and share the generated `/demo/<code>` URL with your client.
4. The client can test all 3 portals (`Teacher/Admin`, `Student`, `Parent`) via 1-click access up to **10 opens**; on the 11th open, the link automatically locks out until you reset or create a new link.
