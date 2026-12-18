# LectureCanvas Public Edition — Deploy & Monetization Guide

This folder (`D:\lecture canvas (public)`) is your **standalone commercial / public-facing edition** of LectureCanvas.  
Your personal workspace remains completely untouched in `D:\lecture canvas`.

---

## What Changed for Public Users

1. **Multi-User First-Run Onboarding (`#onboardingModal`)**
   - New visitors choose their **Name**, **Exam / Learning Track** (`JEE Engineering`, `NEET Medical`, `Coding & DSA`, `High School & Boards`), **Day Mode** (`School Day`, `Day Off`, `Weekend`), and **Break Window**.
   - Re-openable anytime from Home (`✨ Personalize`), Plan Studio, or `Ctrl + K`.

2. **Cloud-Safe Server (`server.mjs`)**
   - Listens on `HOST || 0.0.0.0` and `PORT || 4174` (uses Render/Railway/Fly `PORT` automatically).
   - No local disk reads (`D:\backlog` removed) and no Windows `powershell` child processes.
   - Added `GET /api/health` for uptime checks and per-IP rate limiting on `/api/chat` (25 req/min) and `/api/video-context` (45 req/min).

3. **My Library (`studyPlan.js`)**
   - Browser-based study library where students import `.md` / `.txt` / `.html` notes or save video/PDF links into `localStorage` (`lecturecanvas_public:v1:*`).

4. **Pro Licensing UI (`#proModal`)**
   - Clicking **PRO** in the top bar shows Free vs Pro plans and lets users enter an activation key (`LC-PRO-...`).
   - Built-in demo activation key for testing: `LC-PRO-2026-DEMO`.

---

## Running Locally

```bash
cd "D:\lecture canvas (public)"
npm install
npm start
```

Open `http://localhost:4174`.  
Optional AI tutor key (server-side only):

```bash
set GEMINI_API_KEY=your_key_here
npm start
```

---

## Deploying Online (Render / Railway / Fly.io)

1. Push `D:\lecture canvas (public)` to a **new Git repository** (do **not** commit `node_modules/` or `.env` keys).
2. Create a Web Service on **Render**, **Railway**, or **Fly.io**:
   - Build Command: `npm install`
   - Start Command: `npm start` (or `node --use-system-ca server.mjs`)
   - Environment Variables:
     - `GEMINI_API_KEY` (optional, enables live Gemini tutor answers)
     - `GEMINI_MODEL` (optional, defaults to `gemini-2.5-flash`)
     - `PORT` (provided automatically by your host)
3. Verify `GET /api/health` returns `{ "ok": true, ... }`.

---

## Selling & License Validation Checklist

- **Freemium Storefront (Gumroad / Lemon Squeezy / Razorpay)**:
  - Host the Free Community edition publicly so students try the YouTube sync + stylus canvas + 2D schedule visualizer immediately.
  - Sell lifetime/yearly **Pro** access or exam preset packs (JEE / NEET / Coding / Custom Tracks).
- **Upgrading Key Verification to Server-Side**:
  - Currently `activateProLicense()` in `studyPlan.js` validates `LC-PRO-*` keys locally in the browser for instant demo/MVP distribution.
  - Before high-volume paid launches, add a `POST /api/verify-license` endpoint in `server.mjs` that calls Lemon Squeezy's `/v1/licenses/validate` or your own database so keys are verified remotely.
