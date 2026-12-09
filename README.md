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

PROJECT TITLE: TriPlan AI – Intelligent Multi-Agent Event Planner

TAGLINE:
Three AI Agents. One Perfectly Planned Event.

YOUR ROLE:
Act as a senior full-stack software engineer, multi-agent
system architect, AI engineer, UI/UX designer, database
architect and software testing engineer.

You are responsible for designing, developing, testing
and preparing a complete production-ready web application.

IMPORTANT:
This is a hackathon competition project.
The application must be built during the competition.
Do not use pre-built project templates or copied projects.
Create the application from scratch inside the current
GitHub repository.

==================================================
1. OFFICIAL PROBLEM STATEMENT
==================================================

Build and deploy an AI Event Planner web application.

The user provides:
- Event type
- Event date
- Budget
- Number of guests

Three AI agents work together:

1. MASTERMIND
   Breaks the task into steps and assigns them.

2. WORKHORSE
   Completes each assigned task.

3. DEVIL'S ADVOCATE
   Checks for mistakes and risks and sends work back
   to be fixed.

The application must generate:
- Event schedule
- Budget split
- Preparation checklist

The final plan must be practical, checked and ready to use.

Do not build an ordinary event management website.
The central feature must be the collaboration of
three independent agents.

==================================================
2. PROJECT OBJECTIVE
==================================================

Create an intelligent event-planning assistant that
understands user requirements, makes context-aware
decisions, generates a complete event plan and
automatically checks its own output.

The system must demonstrate:

- Intelligent task decomposition.
- Context-aware decision-making.
- Task assignment and execution.
- Budget optimization.
- Schedule conflict detection.
- Checklist completeness verification.
- Error correction and revalidation.
- Explainable agent decisions.

All three agents must have separate responsibilities,
separate modules and a shared structured event object.

The agents must exchange actual generated data.

Do not simulate agent collaboration using static
messages or decorative animations.

==================================================
3. TECHNOLOGY STACK
==================================================

Use the following technologies:

Frontend:
- React.js
- Vite
- JavaScript
- Tailwind CSS or modular CSS
- Lucide React icons
- Recharts for analytics

Application logic:
- Independent JavaScript agent modules.
- Shared structured event state.
- Deterministic business logic.
- Context-aware decision engine.
- Validation and correction engine.

Storage:
- LocalStorage for saving event plans.

Deployment:
- Vercel or Netlify.
- Static frontend deployment.

Version control:
- Git and GitHub.

IMPORTANT TECHNICAL CONSTRAINTS:

- Do not require paid APIs.
- Do not require API keys.
- Do not depend on an external LLM to make the
  core application functional.
- All important planning and validation logic
  must work locally.
- Do not falsely claim that rule-based agents
  are autonomous LLM agents.
- Keep the application lightweight.
- Avoid unnecessary dependencies.

==================================================
4. THREE-AGENT ARCHITECTURE
==================================================

Implement three separate intelligent agents.

AGENT 1: MASTERMIND
ROLE: STRATEGIC PLANNER

Responsibilities:

1. Receive user event details.
2. Analyze event type, date, budget and guest count.
3. Identify event-specific requirements.
4. Break the event into smaller tasks.
5. Categorize tasks.
6. Assign task priorities.
7. Identify task dependencies.
8. Create the initial execution strategy.
9. Send structured tasks to Workhorse.

Example tasks:

- Venue preparation.
- Catering arrangements.
- Guest management.
- Decoration.
- Equipment preparation.
- Photography.
- Transportation.
- Emergency arrangements.

Decision-making:
Mastermind must adapt task selection according
to the selected event type and guest count.

A college festival should not receive the same
task structure as a birthday party.

Output:
Structured planning object containing tasks,
priorities, dependencies and planning assumptions.

AGENT 2: WORKHORSE
ROLE: EXECUTION SPECIALIST

Responsibilities:

1. Receive tasks from Mastermind.
2. Execute each planning task.
3. Generate event schedule.
4. Calculate budget allocations.
5. Generate preparation checklist.
6. Estimate task completion deadlines.
7. Return completed planning data to Devil's Advocate.

EVENT SCHEDULE:

Generate a logical timeline including:

- Preparation.
- Venue setup.
- Equipment testing.
- Guest arrival.
- Opening ceremony.
- Main activities.
- Refreshment breaks.
- Closing activities.
- Cleanup.

Use sensible event duration assumptions.

Avoid overlapping activities.

Allow users to edit the generated schedule.

BUDGET MANAGEMENT:

Generate budget categories:

- Venue.
- Food and refreshments.
- Decorations.
- Audio and equipment.
- Photography.
- Transportation.
- Emergency reserve.
- Miscellaneous expenses.

Requirements:

- Calculate allocations mathematically.
- Adapt allocations to guest count and event type.
- Never exceed available budget.
- Display total allocated amount.
- Display remaining amount.
- Display category percentages.
- Highlight expensive categories.
- Allow users to edit allocations.
- Revalidate after manual changes.

All expenses must be presented as estimates,
not guaranteed vendor quotations.

CHECKLIST GENERATION:

Create actionable tasks containing:

- Task ID.
- Task name.
- Description.
- Category.
- Priority.
- Deadline.
- Completion status.

Allow users to:
- Mark tasks complete.
- Mark tasks pending.
- Edit task descriptions.
- Add custom tasks.
- Delete unnecessary tasks.

Update progress dynamically.

AGENT 3: DEVIL'S ADVOCATE
ROLE: QUALITY CONTROLLER AND RISK ANALYST

This agent is the most important differentiating
feature of the application.

Responsibilities:

1. Review Workhorse's complete output.
2. Identify budget errors.
3. Identify schedule conflicts.
4. Detect missing tasks.
5. Identify unrealistic allocations.
6. Check task dependencies.
7. Identify insufficient preparation time.
8. Generate risk warnings.
9. Return correction instructions to Workhorse.
10. Revalidate the corrected plan.

VALIDATION CATEGORIES:

A. Budget validation
- Check total allocated budget.
- Check category calculations.
- Check remaining budget.
- Detect overspending.
- Detect negative allocations.

B. Schedule validation
- Detect overlapping activities.
- Detect invalid time ranges.
- Check preparation and cleanup time.
- Verify chronological order.

C. Checklist validation
- Detect missing essential tasks.
- Check task deadlines.
- Check priorities.
- Verify dependencies.

D. Practicality validation
- Compare guest count against planned resources.
- Identify unrealistic assumptions.
- Identify high-risk arrangements.
- Check whether preparation time is sufficient.

CORRECTION WORKFLOW:

If errors are detected:

1. Generate a structured issue report.
2. Identify the responsible task.
3. Assign severity: LOW, MEDIUM or HIGH.
4. Generate a specific correction instruction.
5. Return the issue to Workhorse.
6. Workhorse modifies the affected output.
7. Devil's Advocate rechecks the updated output.
8. Repeat until mandatory checks pass or the
   maximum revision limit is reached.

Implement a maximum of three correction cycles.

If unresolved critical issues remain, do not show
the plan as fully approved.

Show the remaining issues transparently.

==================================================
5. MULTI-AGENT COMMUNICATION ENGINE
==================================================

Create a central orchestration module.

Suggested module:

src/agents/agentOrchestrator.js

It must coordinate:

Mastermind -> Workhorse -> Devil's Advocate.

When corrections are needed:

Devil's Advocate -> Workhorse -> Devil's Advocate.

The orchestration engine must:

- Pass structured objects between agents.
- Maintain agent execution status.
- Maintain correction history.
- Record agent decisions.
- Record detected problems.
- Record completed corrections.
- Track the number of review cycles.
- Maintain final approval status.

Create a readable execution log.

Example:

[MASTER MIND]
Event requirements analyzed.

[MASTER MIND]
12 planning tasks generated.

[WORKHORSE]
Schedule generated.

[WORKHORSE]
Budget allocation completed.

[DEVIL'S ADVOCATE]
Budget exceeds available funds.

[DEVIL'S ADVOCATE]
Correction requested.

[WORKHORSE]
Budget redistributed.

[DEVIL'S ADVOCATE]
Budget validation passed.

[DEVIL'S ADVOCATE]
Final review completed.

[ORCHESTRATOR]
Event plan approved.

IMPORTANT:
These messages must be generated from real
agent execution events, not hardcoded output.

==================================================
6. USER INPUT MODULE
==================================================

Create a beautiful event creation interface.

Required fields:

1. EVENT TYPE

Dropdown options:

- Birthday Party.
- College Festival.
- Workshop.
- Wedding.
- Conference.
- Corporate Event.
- Cultural Event.
- Custom Event.

2. EVENT DATE

- Date picker.
- Prevent past dates.
- Display selected date.

3. TOTAL BUDGET

- Numeric input.
- Support Indian Rupees.
- Display formatted currency.
- Prevent negative values.

4. NUMBER OF GUESTS

- Positive integer.
- Prevent zero or negative values.
- Validate unreasonable values.

5. OPTIONAL PREFERENCES

- Indoor or outdoor.
- Morning, afternoon or evening.
- Preferred event duration.
- Special requirements.

Add a prominent button:

GENERATE MY EVENT PLAN

Show meaningful validation errors.

==================================================
7. MAIN APPLICATION DASHBOARD
==================================================

Create an attractive dashboard with the following
sections.

A. OVERVIEW

Display:

- Event name.
- Event type.
- Event date.
- Guest count.
- Total budget.
- Budget remaining.
- Overall readiness.
- Checklist completion percentage.

B. AGENT COLLABORATION

Display three separate agent cards.

Each card must contain:

- Agent icon.
- Agent name.
- Agent role.
- Current status.
- Assigned tasks.
- Completed tasks.
- Current decisions.

Use status indicators:

- Waiting.
- Processing.
- Reviewing.
- Correction required.
- Completed.
- Approved.

Include a live activity timeline.

C. EVENT SCHEDULE

Create an interactive chronological timeline.

Display:

- Activity name.
- Start time.
- End time.
- Duration.
- Description.
- Responsible task.
- Status.

Allow editing and revalidation.

D. BUDGET PLANNER

Display:

- Total available budget.
- Allocated amount.
- Remaining amount.
- Category-wise allocation.
- Percentage distribution.

Use attractive charts.

Provide a detailed category breakdown.

E. PREPARATION CHECKLIST

Display:

- All generated tasks.
- Priority labels.
- Deadlines.
- Completion status.
- Progress indicator.

Allow interactive task management.

F. RISK AND VALIDATION CENTER

Display:

- Budget validation.
- Schedule validation.
- Checklist validation.
- Practicality validation.
- Detected risks.
- Correction history.
- Final approval status.

G. FINAL EVENT REPORT

Generate a consolidated report containing:

- Event summary.
- Planning assumptions.
- Final schedule.
- Budget breakdown.
- Preparation checklist.
- Risk assessment.
- Agent collaboration summary.
- Validation results.

Provide print-friendly export functionality.

==================================================
8. ADVANCED INTELLIGENT FEATURES
==================================================

Implement these features where time permits.

1. SMART BUDGET GUARD

Automatically identify overspending.

Redistribute allocations according to category
priorities and event requirements.

Never silently remove essential expenses.

2. SCHEDULE CONFLICT DETECTOR

Detect overlapping events and invalid durations.

Suggest suitable alternative timings.

3. EVENT CONTEXT ENGINE

Use event type, guest count and optional preferences
to customize the entire planning process.

4. RISK PREDICTION

Identify possible planning risks such as:

- Insufficient setup time.
- High guest count.
- Missing venue arrangements.
- Incomplete preparation.
- Insufficient contingency budget.

Use explainable rules, not unsupported predictions.

5. SMART CHECKLIST

Automatically create event-specific tasks.

6. PLAN REGENERATION

Allow users to modify their inputs and regenerate
the complete plan.

7. PERSISTENT STORAGE

Save plans using LocalStorage.

Restore saved plans after refreshing the browser.

8. PRINTABLE REPORT

Generate a professional report suitable for
sharing and printing.

==================================================
9. UI/UX DESIGN
==================================================

Design a premium, professional SaaS interface.

DESIGN DIRECTION:

Theme:
Dark premium dashboard.

Colors:
- Deep navy background.
- Violet primary accents.
- Cyan secondary accents.
- White and light-gray typography.
- Green for successful validation.
- Orange for warnings.
- Red for critical issues.

Design elements:

- Elegant gradient backgrounds.
- Glass-like dashboard cards.
- Subtle shadows.
- Smooth transitions.
- Clean typography.
- Professional icons.
- Responsive layouts.
- Interactive charts.
- Consistent spacing.
- Clear navigation.

Create a polished landing page.

Include:

- TriPlan AI branding.
- Attractive hero section.
- Clear value proposition.
- Three-agent introduction.
- How-it-works section.
- Start planning button.

DASHBOARD NAVIGATION:

- Overview.
- Agent Room.
- Schedule.
- Budget.
- Checklist.
- Risk Center.
- Final Report.

Make the interface responsive for laptop,
desktop, tablet and mobile.

Ensure accessibility and readable contrast.

Avoid excessive animations that reduce performance.

==================================================
10. PROJECT ARCHITECTURE
==================================================

Use a modular and maintainable folder structure.

Suggested structure:

src/
  agents/
    mastermind.js
    workhorse.js
    devilsAdvocate.js
    agentOrchestrator.js

  components/
    Navbar.jsx
    Sidebar.jsx
    EventForm.jsx
    AgentCard.jsx
    AgentActivity.jsx
    Timeline.jsx
    BudgetChart.jsx
    BudgetBreakdown.jsx
    Checklist.jsx
    RiskReport.jsx
    StatCard.jsx

  pages/
    Home.jsx
    Dashboard.jsx
    AgentRoom.jsx
    Schedule.jsx
    Budget.jsx
    ChecklistPage.jsx
    RiskCenter.jsx
    FinalReport.jsx

  services/
    eventService.js
    budgetService.js
    scheduleService.js
    validationService.js
    storageService.js

  utils/
    dateUtils.js
    currencyUtils.js
    validators.js

  styles/
    global.css

  App.jsx
  main.jsx

Use reusable components and keep business logic
separate from presentation logic.

You may improve this architecture if necessary,
but preserve the independent agent modules.

==================================================
11. DATA CONSISTENCY AND VALIDATION
==================================================

Use a consistent shared event data structure.

Ensure:

- All agents receive the same event information.
- Budget calculations use the same source values.
- Schedule corrections update the final schedule.
- Checklist updates reflect in progress indicators.
- Manual changes trigger revalidation.
- The final report reflects the latest approved plan.
- No contradictory information appears between pages.

Do not use random values for important calculations.

Use deterministic and explainable calculations.

Display assumptions wherever exact information
cannot be known from user input.

==================================================
12. SECURITY AND RESPONSIBLE IMPLEMENTATION
==================================================

- Validate all user inputs.
- Prevent invalid numerical values.
- Never expose API keys.
- Do not collect unnecessary personal data.
- Do not fabricate actual vendors or quotations.
- Clearly label estimated expenses.
- Do not claim that a venue is booked.
- Do not claim that a service provider is confirmed.
- Do not create misleading event confirmations.
- Keep all core functionality usable locally.

==================================================
13. TESTING REQUIREMENTS
==================================================

Test the following scenarios:

TEST 1:
Birthday party with 50 guests and limited budget.

TEST 2:
College festival with 500 guests and a larger budget.

TEST 3:
Workshop with 100 guests and moderate budget.

TEST 4:
Wedding with 300 guests.

TEST 5:
Very low budget.

TEST 6:
Invalid guest count.

TEST 7:
Past event date.

TEST 8:
Budget allocation exceeding available budget.

TEST 9:
Overlapping schedule activities.

TEST 10:
Missing essential checklist items.

TEST 11:
Manual budget modification.

TEST 12:
Agent correction and revalidation.

TEST 13:
Refresh browser and restore saved event plan.

TEST 14:
Print final report.

Verify that all tests produce sensible outcomes.

==================================================
14. PERFORMANCE AND CODE QUALITY
==================================================

- Keep components small and reusable.
- Avoid unnecessary dependencies.
- Avoid duplicate business logic.
- Handle application errors gracefully.
- Optimize rendering.
- Use meaningful variable names.
- Maintain consistent code formatting.
- Remove unused files.
- Avoid unnecessary assets.
- Keep the repository below 10 MB.
- Do not commit secrets.

==================================================
15. README DOCUMENTATION
==================================================

Generate a complete README.md.

Include:

1. Project title.
2. Project overview.
3. Official challenge vertical.
4. Problem statement.
5. Proposed solution.
6. Three-agent architecture.
7. Mastermind functionality.
8. Workhorse functionality.
9. Devil's Advocate functionality.
10. Agent communication workflow.
11. Correction mechanism.
12. Technology stack.
13. Project folder structure.
14. How to install.
15. How to run locally.
16. How to use the application.
17. Budget calculation approach.
18. Schedule validation approach.
19. Testing scenarios.
20. Assumptions and limitations.
21. Actual development prompts used.
22. Public deployment URL.

Do not invent development steps or claim
features that are not implemented.

==================================================
16. FINAL IMPLEMENTATION INSTRUCTIONS
==================================================

Follow this implementation order:

PHASE 1:
Inspect the repository and establish the React
application foundation.

PHASE 2:
Implement the three independent agents.

PHASE 3:
Implement the orchestration and correction engine.

PHASE 4:
Implement schedule generation.

PHASE 5:
Implement budget calculation and validation.

PHASE 6:
Implement checklist generation.

PHASE 7:
Build the dashboard and connect all modules.

PHASE 8:
Implement risk reporting and final approval.

PHASE 9:
Implement LocalStorage and report export.

PHASE 10:
Test the complete application.

PHASE 11:
Generate README documentation.

PHASE 12:
Prepare the production build and deployment.

IMPORTANT DEVELOPMENT RULES:

- Do not stop at a frontend mockup.
- Do not leave buttons nonfunctional.
- Do not use hardcoded agent results.
- Do not implement fake AI conversations.
- Do not skip the Devil's Advocate correction loop.
- Do not compromise core functionality for animations.
- Do not overwrite working modules unnecessarily.
- Test each major module after implementation.
- Fix errors before moving to the next phase.

If time is limited, prioritize:
1. Working three-agent workflow.
2. Event schedule.
3. Budget allocation.
4. Devil's Advocate review and correction.
5. Checklist.
6. Professional dashboard.
7. Additional enhancements.

FINAL ACCEPTANCE CRITERIA:

The application is complete only when:

1. A user can enter event details.
2. Mastermind creates structured tasks.
3. Workhorse generates a schedule, budget and checklist.
4. Devil's Advocate identifies actual problems.
5. Workhorse receives and applies corrections.
6. Devil's Advocate revalidates the result.
7. Final approval status is accurate.
8. The dashboard displays real generated data.
9. The application survives browser refresh.
10. The production build succeeds.

Build a polished, reliable and genuinely functional
multi-agent event-planning application.

The final product should demonstrate intelligent
decision-making, real collaboration, practical
usability, security and clean code.

Start implementing now.


## 22. Public Deployment URL
https://triplanai.netlify.app/
