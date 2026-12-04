# Dr. Ful‑fol – Frontend demo

 Team Believers · BUET

 A clickable **frontend-only** demo of the Dr. Ful‑fol crop care app, with three user types (**Farmer**, **Food Expert**, **Admin**) and dummy data.

 There is **no backend**: all data lives in browser(localStorage), so it survives a refresh but is **not shared between devices or browsers**.

---


## 1. How to run it

### Step 1: Install Node.js (one time)
- Download and install **Node.js 18 or newer** (the "LTS" version) from <https://nodejs.org>.
- Check it worked: open a terminal (Command Prompt / PowerShell on Windows, Terminal on macOS/Linux) and run:
  ```bash
  node -v
  npm -v
  ```
  Both should print a version number.

### Step 2: Install the project's packages (one time)
Unzip the project, open a terminal **inside the project folder** (the folder that has `package.json`), and run:
```bash
npm install
```
This downloads React, Vite, Tailwind and the icon library into `node_modules/` (needs internet, takes about a minute).

### Step 3: Start the demo
```bash
npm run dev
```
Your browser should open **http://localhost:5173** automatically. If not, open that address yourself.
Stop the server with `Ctrl + C` in the terminal.

### Optional: production build
```bash
npm run build     # creates the dist/ folder (static files you can host anywhere)
npm run preview   # serves the built version at http://localhost:4173
```
To put it online, upload the `dist/` folder to any static host (e.g. Netlify, Vercel, GitHub Pages).
Configure the host to send all routes to `index.html` (single‑page app), otherwise refreshing a
page like `/farmer/sessions` gives a 404.

### Open it on your phone (same Wi‑Fi)
```bash
npm run dev -- --host
```
Then open the "Network" address it prints (e.g. `http://192.168.0.5:5173`) on your phone.

---

## 2. Demo accounts

All passwords are **`demo123`**. On the login page you can also just click an account.

| Role | Username | Name | Notes |
|---|---|---|---|
| Farmer | `rahim` | Rahim Uddin (Rangpur) | Rice + potato sessions, one answered case |
| Farmer | `rahima` | Rahima Begum (Bogura) | Tomato + potato sessions |
| Farmer | `jamal` | Jamal Mia (Jashore) | No sessions yet (try starting one) |
| Food expert | `nasrin` | Dr. Nasrin Akter | Rice & potato specialist |
| Food expert | `hasan` | Hasan Mahmud | Tomato, potato & rice |
| Food expert | `farhana`, `sumon` | – | **Pending approval**: can’t log in until the admin approves |
| Admin | `admin` | Admin | Approvals, users, settings |

---

## 3. What you can try

### Screen sizes
Every role (Farmer, Food Expert, Admin) works on **both computer and phone**:
- **Computer / tablet (768 px and wider):** full-screen layout with a green sidebar.
- **Phone:** top bar with a menu button, plus a bottom navigation bar (the farmer’s big round camera button opens “Ask the crop doctor”).

To check the phone layout on a computer: press `F12` in Chrome/Edge, then the phone icon (device toolbar), and pick e.g. "iPhone 12".

### Farmer
- **Home**: banner, today’s tasks (tick them off), crop sessions, latest question, news.
- **Ask (camera button)**: choose a crop, add photos (real upload, or "use a sample photo"),
  tick symptoms, write a note → the simulated AI shows its top 3 guesses + safe first steps → the case goes to an expert.
- **My cases**: status tracker, AI guess, the expert’s confirmed answer, and chat.
- **Sessions**: start a session (crop → expert’s crop guide → start date), then open it to see the
  **next 7 days of activities** (water, fertilizer, medicine, weeding, checks). Mark today’s tasks Done / Skip.
- **News**: updates and the seed catalogue, filtered to "my crops".
- **Bell**: notifications (expert answers, daily tasks, new seeds).

### Food expert
- **Dashboard**: waiting cases, high priority, disease chart.
- **Case queue → open a case**: Agree with the AI or correct it, edit the treatment template,
  choose follow-up tasks (added to the farmer’s crop session), **Send solution**,
  **Ask for more info**, or **Transfer** to another expert.
- **Crop events**: three demo crop guides (Aman rice, potato, tomato) with a timeline chart.
  Edit stages and activities and save a new version, or copy an event.
- **Seed varieties**: add a new seed and announce it to farmers.
- **Post an update**: news targeted by crop and region.

### Admin
- **Overview**, **Expert approvals** (approve `farhana`, then log in as her), **Users** (suspend/re‑activate), **Settings**.

### Demo tools (floating wrench button, bottom right)
- **Jump to next day**: moves the demo calendar forward and sends farmers today’s task notifications.
- **Simulate expert deadline passed**: moves the oldest waiting case to the next expert.
- **Reset demo data**: back to the starting data.
- **Switch account**.

### Suggested 2‑minute demo story
1. Log in as **rahim** → Ask → Rice → sample photo → tick "Spots on leaves" → link to "North paddy plot" → send.
2. Switch account → **nasrin** → Case queue → open the new case → Agree → Send solution.
3. Switch back to **rahim** → bell shows the answer → open the rice session: treatment tasks are now in the next 7 days.
4. Demo tools → **Jump to next day** → new daily task notification.
5. Log in as **hasan** → Seed varieties → add a seed → log in as a farmer → News.

---

## 4. Important notes about the dummy data

- The **AI is simulated** (`src/lib/ai.ts`): it picks diseases from the crop + ticked symptoms. No real model runs.
- The **crop schedules** in `src/data/cropEvents.ts` are **illustrative only**, loosely based on common public
  guidance. They are **not agronomic advice**. Real schedules must be written/verified by qualified experts
  (e.g. BRRI, BARI, DAE).
- **Treatment templates** (`src/data/diseases.ts`) are generic and non‑chemical first; real products and doses must come from official guidelines.
- **Seed varieties** are labelled "(demo)". Replace them with official information.
- The banner (`public/banner-bd-field.svg`) and sample leaf photos (`public/samples/`) are original illustrations made for this demo.
  You can replace the banner with your own photo (keep the same file name, or change the `src` in
  `src/pages/Login.tsx` and `src/pages/farmer/Home.tsx`). Use only photos you have the right to use.

---

## 5. Project structure

```
src/
  types.ts              data types (User, CropEvent, CropSession, DiseaseCase, …)
  data/
    seed.ts             starting dummy data (accounts, sessions, cases, seeds, news)
    cropEvents.ts       the 3 demo crop guides (stages + activities)
    diseases.ts         diseases per crop, symptoms, treatment templates
  lib/
    store.ts            tiny in-browser database (localStorage)
    api.ts              mock API: every action the screens can do  ← swap for real backend calls later
    schedule.ts         turns a crop guide + start date into dated tasks / next 7 days
    ai.ts               fake AI diagnosis
    dates.ts            date helpers
  components/           shared UI (buttons, cards, modal, demo tools)
  layouts/AppLayout.tsx one responsive layout for all roles (sidebar on computer, bottom bar on phone)
  pages/
    Login.tsx
    farmer/             Home, AskDoctor, Cases, CaseDetail, Sessions, NewSession, SessionDetail, News, SeedDetail
    expert/             Dashboard, Queue, CaseReview, Events, EventEditor, Seeds, PostUpdate
    admin/              AdminDashboard, Approvals, Users, Settings
```

**Connecting a real backend later:** keep the screens as they are and replace the functions in
`src/lib/api.ts` (and the reads in `store.ts`) with `fetch()` calls to your API.

## 6. Tech stack
React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · React Router 6 · lucide-react icons.


## 7. Troubleshooting
- **`npm` not found** → install Node.js (step 1) and open a new terminal.
- **Port 5173 already in use** → `npm run dev -- --port 5174`.
- **Old data / something looks stuck** → Demo tools → *Reset demo data* (or clear the site’s storage in the browser).
- **Uploaded photos disappear after many uploads** → browser storage is limited (about 5 MB); reset the demo.

## Chatbot help
 ** The project code is written with help of claude ai **

