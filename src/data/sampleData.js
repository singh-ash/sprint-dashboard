// Sample data that mimics ServiceNow u_scrum_tasks export
// Generates realistic sprint/story data for visualization

const ASSIGNMENT_GROUPS = [
  "Platform Engineering",
  "Frontend Team",
  "Backend Services",
  "DevOps & SRE",
  "Data Engineering",
  "Mobile Team",
];

const PROJECTS = [
  { name: "Project Phoenix", color: "#6366f1" },
  { name: "Project Atlas", color: "#06b6d4" },
  { name: "Project Nova", color: "#f59e0b" },
  { name: "Project Horizon", color: "#10b981" },
  { name: "Project Titan", color: "#ef4444" },
];

const SPRINTS = [
  { name: "Sprint 2026.1", start: "2026-01-05", end: "2026-01-16" },
  { name: "Sprint 2026.2", start: "2026-01-19", end: "2026-01-30" },
  { name: "Sprint 2026.3", start: "2026-02-02", end: "2026-02-13" },
  { name: "Sprint 2026.4", start: "2026-02-16", end: "2026-02-27" },
  { name: "Sprint 2026.5", start: "2026-03-02", end: "2026-03-13" },
  { name: "Sprint 2026.6", start: "2026-03-16", end: "2026-03-27" },
];

const STATES = [
  "New",
  "Ready",
  "Work in Progress",
  "In Code Review",
  "In QA",
  "In UAT",
  "Closed Complete",
  "Blocked",
  "Deployed",
];

const STORY_TITLES = [
  "Implement user authentication flow",
  "Create dashboard layout components",
  "Set up CI/CD pipeline configuration",
  "Optimize database query performance",
  "Build notification service",
  "Migrate legacy API endpoints",
  "Add unit tests for payment module",
  "Implement search functionality",
  "Create data export feature",
  "Set up monitoring and alerting",
  "Refactor state management layer",
  "Build real-time chat feature",
  "Implement file upload service",
  "Create user profile page",
  "Set up load balancing config",
  "Build analytics dashboard",
  "Implement caching strategy",
  "Create API rate limiting",
  "Build email notification templates",
  "Implement OAuth2 integration",
  "Create mobile responsive layouts",
  "Set up automated testing suite",
  "Build admin management panel",
  "Implement data validation layer",
  "Create error handling framework",
  "Build audit logging system",
  "Implement role-based access control",
  "Create performance benchmarks",
  "Build data migration scripts",
  "Implement webhook integrations",
  "Create deployment automation",
  "Build health check endpoints",
  "Implement feature flag system",
  "Create reporting module",
  "Build user onboarding flow",
  "Implement SSO integration",
  "Create backup and restore system",
  "Build content management system",
  "Implement GraphQL resolvers",
  "Create microservice communication layer",
  "Build automated regression suite",
  "Implement dark mode support",
  "Create localization framework",
  "Build real-time data sync",
  "Implement pagination component",
  "Create design system tokens",
  "Build integration test harness",
  "Implement session management",
  "Create API documentation portal",
  "Build deployment rollback mechanism",
];

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateStories() {
  const rand = seededRandom(42);
  const stories = [];
  let idCounter = 1;

  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
  const randPoints = () => [1, 2, 3, 5, 8, 13][Math.floor(rand() * 6)];

  for (let si = 0; si < SPRINTS.length; si++) {
    const sprint = SPRINTS[si];
    const sprintStart = new Date(sprint.start);
    const sprintEnd = new Date(sprint.end);

    for (const group of ASSIGNMENT_GROUPS) {
      const storiesInSprint = randInt(6, 14);

      for (let i = 0; i < storiesInSprint; i++) {
        const project = pick(PROJECTS);
        const points = randPoints();
        const isBlocked = rand() < 0.08;
        const isInjected = rand() < 0.15 && si > 0;
        const isSpillover = rand() < 0.12 && si > 0;
        const isRework = rand() < 0.1;

        let state;
        if (si < SPRINTS.length - 1) {
          // Past sprints - mostly completed
          const r = rand();
          if (isBlocked) state = "Blocked";
          else if (r < 0.65) state = "Closed Complete";
          else if (r < 0.75) state = "Deployed";
          else if (r < 0.85) state = "In UAT";
          else state = pick(STATES);
        } else {
          // Current sprint - mixed states
          const r = rand();
          if (isBlocked) state = "Blocked";
          else if (r < 0.25) state = "Closed Complete";
          else if (r < 0.35) state = "Deployed";
          else if (r < 0.5) state = "Work in Progress";
          else if (r < 0.6) state = "In Code Review";
          else if (r < 0.7) state = "In QA";
          else if (r < 0.8) state = "In UAT";
          else if (r < 0.9) state = "Ready";
          else state = "New";
        }

        const createdOffset = randInt(0, 5);
        const createdDate = new Date(sprintStart);
        createdDate.setDate(createdDate.getDate() + createdOffset);

        let resolvedDate = null;
        if (["Closed Complete", "Deployed"].includes(state)) {
          const resolveOffset = randInt(createdOffset + 1, 12);
          resolvedDate = new Date(sprintStart);
          resolvedDate.setDate(resolvedDate.getDate() + resolveOffset);
        }

        const cycleTimeDays = resolvedDate
          ? Math.max(1, Math.round((resolvedDate - createdDate) / 86400000))
          : null;

        // Dependency: ~20% of stories depend on another
        let dependsOn = null;
        if (rand() < 0.2 && stories.length > 5) {
          const depIdx = Math.floor(rand() * Math.min(stories.length, 20));
          dependsOn = stories[stories.length - 1 - depIdx]?.number || null;
        }

        // Milestones
        let devCompleteDate = null;
        let uatCompleteDate = null;
        let prodDeployDate = null;

        if (["Closed Complete", "Deployed", "In UAT"].includes(state)) {
          devCompleteDate = new Date(sprintStart);
          devCompleteDate.setDate(devCompleteDate.getDate() + randInt(3, 8));
        }
        if (["Closed Complete", "Deployed"].includes(state)) {
          uatCompleteDate = new Date(devCompleteDate);
          uatCompleteDate.setDate(uatCompleteDate.getDate() + randInt(2, 5));
        }
        if (state === "Deployed") {
          prodDeployDate = new Date(uatCompleteDate);
          prodDeployDate.setDate(prodDeployDate.getDate() + randInt(1, 3));
        }

        const number = `STR-${String(idCounter++).padStart(4, "0")}`;

        stories.push({
          number,
          short_description: pick(STORY_TITLES),
          assignment_group: group,
          sprint: sprint.name,
          sprint_start: sprint.start,
          sprint_end: sprint.end,
          story_points: points,
          state,
          type: isRework ? "Triage" : rand() < 0.15 ? "Defect" : "Story",
          project: project.name,
          project_color: project.color,
          created_on: createdDate.toISOString().split("T")[0],
          resolved_on: resolvedDate
            ? resolvedDate.toISOString().split("T")[0]
            : null,
          blocked: isBlocked,
          blocked_reason: isBlocked
            ? pick([
                "Waiting for API dependency",
                "Environment unavailable",
                "Pending design approval",
                "Third-party service down",
                "Waiting for security review",
              ])
            : null,
          depends_on: dependsOn,
          is_injected: isInjected,
          is_spillover: isSpillover,
          is_rework: isRework,
          cycle_time_days: cycleTimeDays,
          dev_complete_date: devCompleteDate
            ? devCompleteDate.toISOString().split("T")[0]
            : null,
          uat_complete_date: uatCompleteDate
            ? uatCompleteDate.toISOString().split("T")[0]
            : null,
          prod_deploy_date: prodDeployDate
            ? prodDeployDate.toISOString().split("T")[0]
            : null,
          priority: pick(["Critical", "High", "Medium", "Low"]),
        });
      }
    }
  }

  return stories;
}

// Project-level Gantt data
function generateProjectMilestones() {
  return PROJECTS.map((project) => ({
    name: project.name,
    color: project.color,
    milestones: {
      dev_complete: {
        planned_start: "2026-01-12",
        planned_end: "2026-02-20",
        actual_start: "2026-01-14",
        actual_end: "2026-02-25",
        progress:
          project.name === "Project Titan"
            ? 68
            : project.name === "Project Phoenix"
              ? 95
              : project.name === "Project Atlas"
                ? 82
                : project.name === "Project Nova"
                  ? 45
                  : 75,
      },
      uat_complete: {
        planned_start: "2026-02-23",
        planned_end: "2026-03-13",
        actual_start: "2026-02-26",
        actual_end: project.name === "Project Phoenix" ? "2026-03-15" : null,
        progress:
          project.name === "Project Phoenix"
            ? 90
            : project.name === "Project Atlas"
              ? 55
              : project.name === "Project Nova"
                ? 20
                : project.name === "Project Titan"
                  ? 30
                  : 60,
      },
      prod_deployment: {
        planned_start: "2026-03-16",
        planned_end: "2026-03-27",
        actual_start: project.name === "Project Phoenix" ? "2026-03-18" : null,
        actual_end: null,
        progress:
          project.name === "Project Phoenix"
            ? 40
            : project.name === "Project Atlas"
              ? 10
              : 0,
      },
    },
    blocked_stories:
      project.name === "Project Titan"
        ? 4
        : project.name === "Project Nova"
          ? 2
          : project.name === "Project Phoenix"
            ? 1
            : 0,
  }));
}

export const sampleStories = generateStories();
export const sampleProjectMilestones = generateProjectMilestones();
export const ASSIGNMENT_GROUPS_LIST = ASSIGNMENT_GROUPS;
export const PROJECTS_LIST = PROJECTS;
export const SPRINTS_LIST = SPRINTS;
