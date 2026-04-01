# EP Observability Dashboard

> Golden1-branded, dark-mode React dashboard for visualizing Agile sprint & project data sourced from ServiceNow scrum task exports.

---

## Table of Contents

- [Tech Stack & Dependencies](#tech-stack--dependencies)
- [Scripts](#scripts)
- [Project Structure](#project-structure)
- [Architecture Overview](#architecture-overview)
- [Routing](#routing)
- [Data Flow & Context](#data-flow--context)
- [Data Model](#data-model)
- [Sample Data Generation](#sample-data-generation)
- [Utility Functions](#utility-functions)
- [Pages](#pages)
- [Components](#components)
- [Design System](#design-system)
- [Branding](#branding)
- [Logo](#logo)
- [Recent Changes / Changelog](#recent-changes--changelog)

---

## Tech Stack & Dependencies

| Package        | Version   | Purpose                              |
| -------------- | --------- | ------------------------------------ |
| react          | ^19.1.1   | UI framework                         |
| react-dom      | ^19.1.1   | DOM renderer                         |
| react-router   | ^7.9.5    | Client-side routing (BrowserRouter)  |
| recharts       | ^3.3.0    | Charts (LineChart, BarChart)         |
| xlsx           | ^0.18.5   | Excel file parsing (SheetJS)         |
| date-fns       | ^4.1.0    | Date utilities                       |
| vite           | 7.x       | Build tool & dev server              |
| eslint         | Latest    | Linting with react-hooks & refresh   |
| @eslint/js     | Latest    | ESLint base config                   |
| globals        | Latest    | Global variable definitions          |

---

## Scripts

```bash
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Production build to dist/
npm run lint     # ESLint check
npm run preview  # Preview production build
```

---

## Project Structure

```
sprint-dashboard/
├── index.html                  # Entry HTML (title: "EP Observability Dashboard")
├── package.json                # Dependencies & scripts
├── vite.config.js              # Vite config (react plugin)
├── eslint.config.js            # ESLint config
├── public/
│   ├── logo.svg                # Golden1-branded SVG logo (shield + pulse + eye + G1)
│   └── vite.svg                # Original Vite icon (unused)
├── src/
│   ├── main.jsx                # ReactDOM root render with StrictMode
│   ├── App.jsx                 # BrowserRouter + Routes + DataProvider wrapper
│   ├── index.css               # ALL styles (1006 lines, single-file CSS)
│   ├── context/
│   │   └── DataContext.jsx     # React Context for global state
│   ├── data/
│   │   └── sampleData.js       # Seeded random data generator + constants
│   ├── utils/
│   │   └── dataProcessors.js   # Metric computation + Excel parser
│   ├── components/
│   │   ├── Navbar.jsx           # Top navigation bar
│   │   ├── FileUpload.jsx       # Drag-and-drop Excel upload + sample data loader
│   │   ├── GanttChart.jsx       # SVG-based project milestone Gantt chart
│   │   ├── SprintCard.jsx       # Per-team sprint metric card
│   │   └── DetailModal.jsx      # Expanded view with Recharts (burndown, KPIs)
│   └── pages/
│       ├── Upload.jsx           # Landing page (redirects to /dashboard if data loaded)
│       ├── SprintDashboard.jsx  # Grid/List view of all team sprint cards
│       └── ProjectGantt.jsx     # Gantt chart page wrapper
```

---

## Architecture Overview

```
main.jsx
  └── App.jsx
        ├── DataProvider (React Context)
        ├── BrowserRouter
        │     ├── Navbar (persistent, all routes)
        │     └── Routes
        │           ├── "/" → Upload page
        │           ├── "/dashboard" → SprintDashboard page
        │           ├── "/gantt" → ProjectGantt page
        │           └── "*" → Redirect to "/"
```

- **State Management**: Single React Context (`DataContext`) holds all app state.
- **No external state library** — pure useState + useMemo pattern.
- **No TypeScript** — plain JSX throughout.
- **Single CSS file** — no CSS modules, no Tailwind, no CSS-in-JS.

---

## Routing

| Path         | Page              | Behavior                                    |
| ------------ | ----------------- | ------------------------------------------- |
| `/`          | Upload            | Shows FileUpload; auto-redirects to `/dashboard` if data loaded |
| `/dashboard` | SprintDashboard   | Redirects to `/` if no data loaded          |
| `/gantt`     | ProjectGantt      | Redirects to `/` if no data loaded          |
| `*`          | —                 | Redirects to `/`                            |

---

## Data Flow & Context

### DataContext (`src/context/DataContext.jsx`)

**State:**
```js
stories          // Array<Story> — all story objects
projectMilestones // Array<ProjectMilestone> — Gantt chart data
isDataLoaded     // boolean — controls route guards
fileName         // string — name of loaded file
```

**Exposed Functions:**
```js
loadSampleData()             // Loads sampleStories + sampleProjectMilestones
loadExcelData(data, name)    // Loads parsed Excel stories + sample milestones
clearData()                  // Resets all state to empty
```

**Usage:** `const { stories, projectMilestones, isDataLoaded, ... } = useData();`

---

## Data Model

### Story Object (complete field list)

```js
{
  number: "STR-0001",               // Unique ID (auto-generated or from import)
  short_description: "string",      // Story title
  assignment_group: "string",       // Team name (e.g., "Platform Engineering")
  sprint: "Sprint 2026.6",          // Sprint name
  sprint_start: "2026-03-16",       // ISO date string
  sprint_end: "2026-03-27",         // ISO date string
  story_points: 5,                  // Fibonacci: 1, 2, 3, 5, 8, 13
  state: "Work in Progress",        // See STATES list below
  type: "Story",                    // "Story" | "Defect" | "Triage"
  project: "Project Phoenix",       // Project name
  project_color: "#6366f1",         // Hex color for the project
  created_on: "2026-03-17",         // ISO date string
  resolved_on: "2026-03-24" | null, // ISO date or null
  blocked: false,                   // Boolean
  blocked_reason: null | "string",  // Reason text or null
  depends_on: null | "STR-0042",    // Story number or null (data field retained)
  is_injected: false,               // Added after sprint start
  is_spillover: false,              // Carried over from previous sprint
  is_rework: false,                 // Re-opened or Triage type
  cycle_time_days: 7 | null,        // Days from created to resolved
  dev_complete_date: "2026-03-20" | null,
  uat_complete_date: "2026-03-23" | null,
  prod_deploy_date: "2026-03-25" | null,
  priority: "High"                  // "Critical" | "High" | "Medium" | "Low"
}
```

### STATES (all possible story states)

```js
["New", "Ready", "Work in Progress", "In Code Review", "In QA",
 "In UAT", "Closed Complete", "Blocked", "Deployed"]
```

### ASSIGNMENT_GROUPS (6 teams)

```js
["Platform Engineering", "Frontend Team", "Backend Services",
 "DevOps & SRE", "Data Engineering", "Mobile Team"]
```

### PROJECTS (5 projects with colors)

```js
{ name: "Project Phoenix",  color: "#6366f1" }
{ name: "Project Atlas",    color: "#06b6d4" }
{ name: "Project Nova",     color: "#f59e0b" }
{ name: "Project Horizon",  color: "#10b981" }
{ name: "Project Titan",    color: "#ef4444" }
```

### SPRINTS (6 two-week sprints in 2026)

```js
{ name: "Sprint 2026.1", start: "2026-01-05", end: "2026-01-16" }
{ name: "Sprint 2026.2", start: "2026-01-19", end: "2026-01-30" }
{ name: "Sprint 2026.3", start: "2026-02-02", end: "2026-02-13" }
{ name: "Sprint 2026.4", start: "2026-02-16", end: "2026-02-27" }
{ name: "Sprint 2026.5", start: "2026-03-02", end: "2026-03-13" }
{ name: "Sprint 2026.6", start: "2026-03-16", end: "2026-03-27" }  // Current
```

### ProjectMilestone Object (Gantt data)

```js
{
  name: "Project Phoenix",
  color: "#6366f1",
  milestones: {
    dev_complete: {
      planned_start: "2026-01-12",
      planned_end: "2026-02-20",
      actual_start: "2026-01-14",
      actual_end: "2026-02-25",
      progress: 95   // Percentage (0-100)
    },
    uat_complete: { /* same shape */ },
    prod_deployment: { /* same shape */ }
  },
  blocked_stories: 1   // Count of blocked stories for the project
}
```

---

## Sample Data Generation

**File:** `src/data/sampleData.js`

- Uses **seeded random** (`seededRandom(42)`) for deterministic output.
- Generates ~6-14 stories per team per sprint = ~216-504 total stories.
- Past sprints (1-5): 65% Closed Complete, 10% Deployed, remainder mixed.
- Current sprint (6): 25% Closed, 10% Deployed, rest in various active states.
- ~8% blocked, ~15% injected, ~12% spillover, ~10% rework rates.
- ~20% of stories have a `depends_on` reference to a prior story.
- Milestone dates vary per project with hardcoded progress percentages.

**Exports:**
```js
export const sampleStories = generateStories();
export const sampleProjectMilestones = generateProjectMilestones();
export const ASSIGNMENT_GROUPS_LIST = ASSIGNMENT_GROUPS;
export const PROJECTS_LIST = PROJECTS;
export const SPRINTS_LIST = SPRINTS;
```

---

## Utility Functions

**File:** `src/utils/dataProcessors.js`

### `getSprintMetrics(stories, assignmentGroup)`
Returns `{ currentSprint, sprintMetrics }` where `sprintMetrics` is keyed by sprint name:
```js
{
  sprint, sprintStart, sprintEnd,
  totalPlanned, totalCompleted, totalInjected, totalSpillover, totalRework, totalBlocked,
  totalPlannedPoints, totalCompletedPoints, totalInjectedPoints, totalSpilloverPoints, totalReworkPoints,
  avgCycleTime  // averaged over completed stories
}
```

### `getWeeklyRunningAvg(sprintMetrics, field, windowSize = 3)`
Returns `number[]` — moving average array across all sprints.

### `getTrend(sprintMetrics, field)`
Returns `{ direction: "up" | "down" | "neutral", value: number }` — percentage change from previous to current sprint.

### `getBurndownData(stories, assignmentGroup)`
Returns array of `{ day: "Day 1", date: "2026-03-16", ideal: 42.5, actual: 40 | null }` for the current sprint. Uses linear ideal burn rate. Actual values are `null` for future dates.

### `getProjectKPIs(stories, assignmentGroup)`
Returns array of:
```js
{
  project, color, avgCycleTime, cycleTimeTrend,
  reworkPercent, throughput, totalStories
}
```

### `parseExcelToStories(jsonData)`
Maps Excel JSON rows to Story objects. Handles multiple column name formats:
- `"Short description"` / `"short_description"` / `"Description"`
- `"Assignment group"` / `"assignment_group"`
- `"Story Points"` / `"story_points"`
- `"Sprint start"` / `"sprint_start"`, etc.
- Boolean fields accept `"true"` (string) or `true` (bool).

---

## Pages

### Upload (`src/pages/Upload.jsx`)
- Renders `<FileUpload />` component.
- `useEffect`: if `isDataLoaded`, auto-navigates to `/dashboard`.

### SprintDashboard (`src/pages/SprintDashboard.jsx`)
- Route guard: redirects to `/` if no data.
- **Header**: "EP Observability Dashboard" with team count and current sprint name.
- **Controls**: Count/Points toggle + Grid/List view toggle.
- **Grid view**: `<SprintCard>` for each assignment group in a responsive CSS grid.
- **List view**: `<table>` with `<SprintListRow>` (inline component) showing group, sprint, planned, completed, injected, spillover, rework, velocity bar.
- **Modal**: Clicking any card/row opens `<DetailModal>` for that group.
- Groups are derived from loaded stories or fall back to `ASSIGNMENT_GROUPS_LIST`.

### ProjectGantt (`src/pages/ProjectGantt.jsx`)
- Route guard: redirects to `/` if no data.
- **Header**: "Project Progress" with subtitle.
- Renders `<GanttChart />`.

---

## Components

### Navbar (`src/components/Navbar.jsx`)
- Sticky top bar with glassmorphism (`backdrop-filter: blur(20px)`).
- **Logo**: `<img>` of `/logo.svg` (28×28px) + "EP Observability Dashboard" in gold gradient text.
- **Nav links** (shown only when data loaded): "Gantt Chart" (`/gantt`), "Sprint Board" (`/dashboard`).
- **Right side**: File badge (filename) + "Clear Data" button.
- Uses `<NavLink>` from react-router with `.active` class styling.

### FileUpload (`src/components/FileUpload.jsx`)
- **Hero**: "Sprint & Story Analytics" title (purple gradient).
- **Drag & drop zone**: Accepts `.xlsx` / `.xls` files.
- **Validation**: Checks MIME type and file extension.
- **Processing**: Dynamic `import("xlsx")` → `XLSX.read()` → `sheet_to_json()` → `parseExcelToStories()` → `loadExcelData()`.
- **Sample data button**: Calls `loadSampleData()`.
- **Feature cards**: 3-column grid showing Gantt Chart, Sprint Board, Analytics previews.
- **Error state**: Red banner for invalid/empty files.

### GanttChart (`src/components/GanttChart.jsx`)
- **State**: `filter` (week/month/quarter/all), `hoveredBar` (tooltip).
- **Date range**: Computed from filter. "Today" hardcoded to `2026-03-26`.
- **Layout**: Left labels (240px) + SVG chart area (900px width).
- **Time header**: Weekly tick marks with dashed vertical grid lines.
- **Today line**: Red dashed vertical line.
- **Per project**: Header bar + 3 milestone rows (dev_complete, uat_complete, prod_deployment).
- **Milestone bars**: Background rect (translucent) + progress fill rect + percentage text + hover tooltip showing date range.
- **Blocked indicators**: Red circle markers ("!") for up to 3 blocked stories per project.
- **Milestone colors**:
  - dev_complete: `#6366f1` (indigo)
  - uat_complete: `#f59e0b` (amber)
  - prod_deployment: `#10b981` (emerald)
- **Row height**: 44px, header: 50px, project header: 36px.
- **Legend**: Color dots for each milestone + Blocked dot + Today line indicator.
- **No dependency arrows** (removed).

### SprintCard (`src/components/SprintCard.jsx`)
- **Props**: `group`, `showPoints`, `onClick`.
- Computes metrics using `getSprintMetrics()`, trends using `getTrend()`, running avg using `getWeeklyRunningAvg()`.
- **Velocity bar**: Color-coded (green ≥75%, yellow ≥50%, red <50%).
- **Metric rows**: Planned (📋), Completed (✅), Injected (💉), Spillover (♻️), Rework/Triage (🔄).
- Each row has value + `<TrendIndicator>` (▲/▼ with percentage, green/red coloring).
- Injected/Spillover/Rework use `invertColors` (down = positive = green).
- **Footer**: Running average velocity.

### DetailModal (`src/components/DetailModal.jsx`)
- **Props**: `group`, `onClose`.
- Overlay with backdrop blur, click-outside-to-close.
- **Sprint Burndown** (Recharts `LineChart`): Ideal (dashed indigo) vs Actual (solid emerald) lines.
- **Cycle Time by Project** (Recharts `BarChart`): Bars colored per project, with trend indicators below.
- **Rework by Project** (Recharts `BarChart`): Color thresholds: >15% red, >8% yellow, else green.
- **Throughput by Project** (Recharts `BarChart`): Bars colored per project.
- All chart tooltips styled with dark theme (`#1e1e2e` background).

---

## Design System

### CSS Variables (`:root`)

```css
--bg-primary:    #0a0a1a          /* Page background */
--bg-secondary:  #111128          /* Navbar, modal background */
--bg-card:       #16162e          /* Card backgrounds */
--bg-elevated:   #1e1e3a          /* Hover states */
--border:        rgba(255,255,255,0.08)
--border-hover:  rgba(255,255,255,0.15)
--text-primary:  #e8e8f0          /* Main text */
--text-secondary:#8b8ba0          /* Labels, subtitles */
--text-muted:    #5b5b70          /* Hints, disabled */
--accent:        #6366f1          /* Indigo — primary accent */
--accent-glow:   rgba(99,102,241,0.3) /* Box shadows */
--green:         #10b981          /* Completed, positive */
--yellow:        #f59e0b          /* Injected, warning */
--orange:        #f97316          /* Spillover */
--red:           #ef4444          /* Blocked, negative */
--cyan:          #06b6d4          /* Running average highlight */
```

### Typography
- **Font**: `Inter` (Google Fonts), weights 300-800.
- **Line height**: 1.5.
- **Page titles**: 1.75rem, 700 weight, purple gradient.
- **Upload hero**: 2.5rem, 800 weight, purple-pink gradient.
- **Card headers**: 1rem, 700 weight.

### Layout Patterns
- **Max width**: 1440px (1600px for Gantt page).
- **Padding**: 2rem (1rem on mobile).
- **Card grid**: `repeat(auto-fill, minmax(340px, 1fr))`.
- **KPI grid**: `repeat(auto-fit, minmax(320px, 1fr))`.
- **Border radius**: 14-16px for cards/modals, 8-12px for smaller elements, 6px for buttons.

### Animations
- `spin`: 360° rotation for loading spinner.
- `fadeIn`: Opacity 0→1 for modal overlay.
- `slideUp`: translateY(20px)→0 + opacity for modal content.
- Transitions: 0.2-0.25s for hover states.

### Responsive Breakpoint
- `@media (max-width: 768px)`: Single column cards, hidden nav links, reduced padding.

---

## Branding

- **App name**: "EP Observability Dashboard" (was "Sprint Dashboard").
- **Logo text gradient**: `linear-gradient(135deg, #F6D365, #D4A017)` — Golden1 gold.
- **Favicon**: `/logo.svg` (Golden1 shield logo).
- **Page title gradients**: Still use indigo-purple (`#818cf8` → `#c084fc`).
- **Accent color**: Indigo `#6366f1` throughout UI (buttons, badges, active states).

---

## Logo

**File:** `public/logo.svg` — 64×64 SVG viewBox

- **Shield**: Path outline with gold gradient fill at 15% opacity + 2px stroke.
- **Pulse line**: Polyline heartbeat pattern (observability symbolism), gold gradient stroke 3px.
- **Eye**: Ellipse + inner circle (observability eye symbol), gold gradient.
- **"G1" text**: Centered at bottom, 9px bold, gold gradient fill.
- **Gradients**:
  - `#gold`: `#F6D365` → `#D4A017` → `#B8860B` (diagonal).
  - `#goldLight`: `#FFE066` → `#D4A017` (vertical).

---

## Recent Changes / Changelog

1. **Dependency feature removed from GanttChart**:
   - Removed `showDependencies` state.
   - Removed `dependencies` useMemo computation (was building arrows from `depends_on` field).
   - Removed "Show Dependencies" checkbox toggle from UI.
   - Removed SVG dependency arrow rendering (cubic Bézier paths + arrowheads).
   - Removed `.dependency-toggle` CSS classes.
   - The `depends_on` field remains in the data model (no data changes).

2. **Rebrand from "Sprint Dashboard" to "EP Observability Dashboard"**:
   - Updated `<title>` in `index.html`.
   - Updated navbar logo text.
   - Updated `<h2>` in SprintDashboard page.

3. **Golden1 logo & branding**:
   - Created `public/logo.svg` (shield + pulse + eye + G1 mark).
   - Replaced favicon from `vite.svg` to `logo.svg`.
   - Replaced emoji `📊` logo icon with `<img>` of the SVG.
   - Changed `.logo-text` gradient from purple to gold (`#F6D365` → `#D4A017`).
   - Replaced `.logo-icon` CSS (font-size) with `.logo-icon-img` (width/height 28px).

---

## File Upload: Supported Excel Column Names

The parser (`parseExcelToStories`) maps these column variations:

| Internal Field       | Accepted Column Names                                    |
| -------------------- | -------------------------------------------------------- |
| number               | `Number`, `number`                                       |
| short_description    | `Short description`, `short_description`, `Description`  |
| assignment_group     | `Assignment group`, `assignment_group`                   |
| sprint               | `Sprint`, `sprint`                                       |
| sprint_start         | `Sprint start`, `sprint_start`                           |
| sprint_end           | `Sprint end`, `sprint_end`                               |
| story_points         | `Story Points`, `story_points`                           |
| state                | `State`, `state`                                         |
| type                 | `Type`, `type`                                           |
| project              | `Project`, `project`                                     |
| created_on           | `Created`, `created_on`                                  |
| resolved_on          | `Resolved`, `resolved_on`                                |
| blocked              | `Blocked`, `blocked` (accepts `"true"` or `true`)        |
| blocked_reason       | `Blocked reason`, `blocked_reason`                       |
| depends_on           | `Depends on`, `depends_on`                               |
| is_injected          | `Injected`, `is_injected`                                |
| is_spillover         | `Spillover`, `is_spillover`                              |
| is_rework            | `Rework`, `is_rework` (also true if Type="Triage")       |
| cycle_time_days      | `Cycle time`, `cycle_time_days`                          |
| dev_complete_date    | `Dev complete`, `dev_complete_date`                      |
| uat_complete_date    | `UAT complete`, `uat_complete_date`                      |
| prod_deploy_date     | `Prod deploy`, `prod_deploy_date`                        |
| priority             | `Priority`, `priority` (defaults to "Medium")            |

---

## Gantt Chart Configuration Constants

```js
MILESTONE_LABELS = {
  dev_complete: "Dev Complete",
  uat_complete: "UAT Complete",
  prod_deployment: "Prod Deployment"
}

MILESTONE_COLORS = {
  dev_complete:    { bar: "#6366f1", bg: "rgba(99,102,241,0.15)" },
  uat_complete:    { bar: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  prod_deployment: { bar: "#10b981", bg: "rgba(16,185,129,0.15)" }
}

FILTERS = [
  { key: "week",    label: "This Week" },
  { key: "month",   label: "This Month" },
  { key: "quarter", label: "This Quarter" },
  { key: "all",     label: "All" }
]

// Layout constants
chartWidth = 900
rowHeight = 44
headerHeight = 50
projectHeaderHeight = 36

// Hardcoded reference date
today = new Date("2026-03-26")
defaultDateRange = "2026-01-01" to "2026-04-30" (for "all" filter)
```

---

## Recharts Configuration (DetailModal)

All charts use dark-themed tooltip:
```js
{
  background: "#1e1e2e",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "8px",
  color: "#e0e0f0"
}
```

- **Burndown LineChart**: Height 280px.
  - Ideal line: `#6366f1`, dashed, 2px.
  - Actual line: `#10b981`, solid, 2.5px, dots r=3.
- **BarCharts**: Height 200px each.
  - X-axis: project names, -15° angle, 50px height area.
  - Bars: radius `[4,4,0,0]` (rounded top corners).
  - Grid: `strokeDasharray="3 3"`, `rgba(255,255,255,0.06)`.
