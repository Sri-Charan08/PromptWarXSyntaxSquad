# TriPlan AI — Intelligent Multi-Agent Event Planner

> **Three AI Agents. One Perfectly Planned Event.**

---

## 1. Project Title
**TriPlan AI — Intelligent Multi-Agent Event Planner**

## 2. Project Overview
TriPlan AI is a client-side multi-agent event-planning web application built with React, Vite, Tailwind CSS, Recharts, and Lucide React. Instead of producing a single unchecked plan, TriPlan AI orchestrates **three independent deterministic JavaScript agent modules** (`Mastermind`, `Workhorse`, and `Devil's Advocate`) over a shared structured event object with iterative validation and correction cycles.

All core planning, budget optimization, schedule conflict detection, checklist generation, risk analysis, and LocalStorage persistence run **100% locally in the browser** without requiring paid APIs or external LLM keys.

## 3. Official Challenge Vertical
**The Agent Trio (AI Event Planner)** — Multi-Agent Collaboration & Automated Plan Verification.

## 4. Problem Statement
Organizing an event (college festival, workshop, birthday party, wedding, conference, corporate or cultural event) requires coordinating schedules, splitting a constrained budget, and managing dozens of operational tasks. Manual planning takes time and often misses overspending, overlapping timings, or forgotten safety/setup requirements until too late. A single-pass generator can draft a plan quickly, but without an adversarial reviewer it fails to catch its own mistakes.

## 5. Proposed Solution
TriPlan AI enforces a structured three-agent workflow:
1. **Mastermind** analyzes event context and decomposes workstreams with priorities and dependencies.
2. **Workhorse** executes each task into a chronological timeline, a mathematical 8-category INR budget split, and an actionable deadlined checklist.
3. **Devil's Advocate** audits Workhorse's complete output across Budget, Schedule, Checklist, and Practicality, returning structured correction directives to Workhorse for up to **3 verification cycles**.

## 6. Three-Agent Architecture
Each agent lives in its own independent module under `src/agents/` and communicates through `src/agents/agentOrchestrator.js` using a shared structured event object:

```
User Input ──► [Mastermind] ──► [Workhorse] ──► [Devil's Advocate]
                                    ▲                    │
                                    └── Correction Loop ─┘ (max 3 cycles)
                                                         ▼
                                            Approved / Transparent Advisories
```

## 7. Mastermind Functionality (`src/agents/mastermind.js`)
- Validates and inspects event type, date, lead time, guest count, venue setting (`indoor` / `outdoor` / `hybrid`), time slot, and special requirements.
- Classifies crowd scale (`SMALL`, `MEDIUM`, `LARGE`, `MEGA`).
- Adapts task structures dynamically by event type (e.g., Campus Security & Sound NOC for College Festivals; Custom Cake & Games Kit for Birthday Parties; Workshop Kits & Wi-Fi Credentials for Workshops; Outdoor Weather Shelter & Crowd Marshaling when applicable).
- Assigns task IDs, categories, priorities (`HIGH`, `MEDIUM`, `LOW`), dependencies, and recommended lead-time days.

## 8. Workhorse Functionality (`src/agents/workhorse.js`)
- **Schedule Generation (`src/services/scheduleService.js`)**: Builds a chronological non-overlapping timeline covering Preparation, Venue Setup, Equipment Testing, Guest Arrival, Opening Ceremony, Main Activities, Refreshment Break, Closing Activities, and Cleanup.
- **Budget Allocation (`src/services/budgetService.js`)**: Computes exact integer INR allocations across 8 categories (`Venue`, `Food & Refreshments`, `Decorations`, `Audio & Equipment`, `Photography`, `Transportation`, `Emergency Reserve`, `Miscellaneous`) using context-adapted weights and largest-remainder rounding so allocations never exceed available budget.
- **Checklist Generation**: Maps Mastermind tasks into actionable checklist items with deadlines clamped between today and the event date.
- **Targeted Correction (`applyWorkhorseCorrections`)**: Receives Devil's Advocate directives and repairs overspending, negative allocations, schedule overlaps, missing essential checklist items, and missing outdoor/crowd contingencies.

## 9. Devil's Advocate Functionality (`src/agents/devilsAdvocate.js`)
Audits Workhorse's output via `src/services/validationService.js` across four domains:
- **Budget Validation**: Detects overspending, negative category values, zero catering on 20+ guest events, and emergency reserve < 5%.
- **Schedule Validation**: Detects overlapping blocks, out-of-order sequences, invalid start/end ranges, insufficient pre-arrival prep time, and missing/short cleanup windows.
- **Checklist Validation**: Checks coverage across all 5 essential operational domains (`Venue`, `Catering`, `Equipment`, `Guest Management`, `Emergency`), deadline bounds (`<= eventDate`), and Mastermind dependency coverage.
- **Practicality Validation**: Compares per-guest budget against event-type baselines, flags compressed lead times (`<= 5 days`), verifies outdoor weather shelter tasks, and checks large-crowd safety marshaling (`>= 250 guests`).

## 10. Agent Communication Workflow
`src/agents/agentOrchestrator.js` records every real transition in `executionLog` (`[MASTERMIND]`, `[WORKHORSE]`, `[DEVIL'S ADVOCATE]`, `[ORCHESTRATOR]`) with cycle numbers and timestamps, maintains per-agent `assignedTasks`, `completedTasks`, `status`, and `decisions`, and exposes `revalidateManualPlan` and `autoFixCurrentPlan` for live dashboard edits.

## 11. Correction Mechanism
- Up to **3 automatic review/correction cycles** (`MAX_CORRECTION_CYCLES = 3`).
- Every issue is tagged `LOW`, `MEDIUM`, or `HIGH` with a responsible task and concrete correction instruction.
- If unresolved `HIGH`-severity issues remain after 3 cycles (or after manual user edits), the plan is never falsely marked approved—it displays `UNRESOLVED_CRITICAL_ISSUES` transparently alongside remaining risks.

## 12. Technology Stack
- **Frontend**: React 19, Vite 6, JavaScript (ES Modules), Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons & Analytics**: `lucide-react`, `recharts`
- **Persistence**: Browser `localStorage`
- **Testing**: `vitest`
- **Deployment Targets**: Vercel (`vercel.json`) or Netlify (`netlify.toml`) static build (`dist/`)

## 13. Project Folder Structure
```
triplan-ai/
├── index.html
├── netlify.toml
├── package.json
├── vercel.json
├── vite.config.js
├── README.md
├── tests/
│   └── triplan.test.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── styles/
    │   └── global.css
    ├── utils/
    │   ├── currencyUtils.js
    │   ├── dateUtils.js
    │   └── validators.js
    ├── services/
    │   ├── budgetService.js
    │   ├── eventService.js
    │   ├── scheduleService.js
    │   ├── storageService.js
    │   └── validationService.js
    ├── agents/
    │   ├── mastermind.js
    │   ├── workhorse.js
    │   ├── devilsAdvocate.js
    │   └── agentOrchestrator.js
    ├── components/
    │   ├── AgentActivity.jsx
    │   ├── AgentCard.jsx
    │   ├── BudgetBreakdown.jsx
    │   ├── BudgetChart.jsx
    │   ├── Checklist.jsx
    │   ├── EventForm.jsx
    │   ├── Navbar.jsx
    │   ├── RiskReport.jsx
    │   ├── Sidebar.jsx
    │   ├── StatCard.jsx
    │   └── Timeline.jsx
    └── pages/
        ├── AgentRoom.jsx
        ├── Budget.jsx
        ├── ChecklistPage.jsx
        ├── Dashboard.jsx
        ├── FinalReport.jsx
        ├── Home.jsx
        ├── RiskCenter.jsx
        └── Schedule.jsx
```

## 14. How to Install
```bash
git clone <your-github-repo-url>
cd triplan-ai
npm install
```

## 15. How to Run Locally
```bash
# Start development server
npm run dev

# Run automated test suite (14 tests)
npm test

# Build production bundle
npm run build

# Preview production bundle locally
npm run preview
```

## 16. How to Use the Application
1. Open the app in your browser and fill in **Event Type**, **Event Date**, **Total Budget (INR)**, **Number of Guests**, and optional preferences (or click a quick preset).
2. Click **GENERATE MY EVENT PLAN**.
3. Explore the 7 dashboard sections:
   - **Overview**: Key metrics, readiness score, agent trio summary, and input regeneration.
   - **Agent Room**: Per-agent cards, Mastermind task table, and live execution log.
   - **Schedule**: Edit timings, add blocks, toggle statuses, and auto-resolve overlaps.
   - **Budget**: Interactive Recharts donut/bar charts, category editors, and Smart Budget Guard.
   - **Checklist**: Filter, toggle completion, edit descriptions/deadlines, add/remove tasks.
   - **Risk Center**: Domain validation matrix, risk directives, cycle history, and Workhorse Auto-Fix.
   - **Final Report**: Print-friendly consolidated report (`Print / Save PDF` and `Export JSON`).

## 17. Budget Calculation Approach
Each event type defines baseline weights across 8 cost centers (`Venue`, `Food & Refreshments`, `Decorations`, `Audio & Equipment`, `Photography`, `Transportation`, `Emergency Reserve`, `Miscellaneous`). Weights dynamically shift for large crowds (`>= 250` guests), small gatherings (`<= 30`), outdoor/hybrid settings, and audio/photography keywords in special requirements. Integer INR amounts are assigned using floor + largest-remainder rounding so total allocated funds never exceed the user's budget. All amounts are explicitly labeled as planning estimates, not vendor quotations.

## 18. Schedule Validation Approach
Timelines are anchored to `morning` (07:00), `afternoon` (11:00), or `evening` (15:00) setup starts, scaling setup and cleanup durations by guest tier and outdoor buffers. `detectScheduleConflicts` checks invalid time ranges, chronological order, pairwise overlaps, pre-arrival setup adequacy (`>= 45m`, or `>= 90m` for large/outdoor events), and cleanup window presence.

## 19. Testing Scenarios
All 14 required test scenarios are implemented and passing in `tests/triplan.test.js`:
1. Birthday party (50 guests, limited budget)
2. College festival (500 guests, large budget, outdoor)
3. Workshop (100 guests, moderate budget)
4. Wedding (300 guests)
5. Very low budget practicality flagging
6. Invalid guest count rejection
7. Past event date rejection
8. Overspending detection & Smart Budget Guard correction
9. Overlapping schedule detection & chronological repair
10. Missing essential checklist items detection & restoration
11. Manual budget modification live revalidation
12. Agent auto-fix cycle & revalidation
13. LocalStorage save & browser-refresh restoration
14. Final Report data & execution log completeness

## 20. Assumptions and Limitations
- **Deterministic Local Logic**: Agents use rule-based deterministic engines rather than generative external LLMs; this guarantees zero API cost, offline reliability, and reproducible outputs.
- **No Vendor Confirmations**: TriPlan AI does not book venues, confirm vendors, or provide real-time vendor quotations; all INR allocations are planning estimates.
- **Client-Side Storage**: Plans are stored in browser `localStorage` (up to 12 most recent plans) and remain private to the user's browser session.

## 21. Actual Development Prompts Used
- Designed and implemented from scratch based on the hackathon specification: *"TriPlan AI – Intelligent Multi-Agent Event Planner (The Agent Trio: Mastermind, Workhorse, Devil's Advocate)"*.

## 22. Public Deployment URL
- Ready for static deployment on **Vercel** (`vercel.json` included) or **Netlify** (`netlify.toml` included). Deploy the repository or `dist/` directory and update this section with your live URL after deploying.
