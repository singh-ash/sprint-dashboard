import { SPRINTS_LIST } from "../data/sampleData";

export function getSprintMetrics(stories, assignmentGroup) {
  const groupStories = stories.filter(
    (s) => s.assignment_group === assignmentGroup,
  );

  const currentSprint = SPRINTS_LIST[SPRINTS_LIST.length - 1].name;
  const sprintMetrics = {};

  for (const sprint of SPRINTS_LIST) {
    const sprintStories = groupStories.filter((s) => s.sprint === sprint.name);
    const completed = sprintStories.filter((s) =>
      ["Closed Complete", "Deployed"].includes(s.state),
    );
    const injected = sprintStories.filter((s) => s.is_injected);
    const spillover = sprintStories.filter((s) => s.is_spillover);
    const rework = sprintStories.filter(
      (s) => s.is_rework || s.type === "Triage",
    );
    const blocked = sprintStories.filter((s) => s.blocked);

    sprintMetrics[sprint.name] = {
      sprint: sprint.name,
      sprintStart: sprint.start,
      sprintEnd: sprint.end,
      totalPlanned: sprintStories.length,
      totalCompleted: completed.length,
      totalInjected: injected.length,
      totalSpillover: spillover.length,
      totalRework: rework.length,
      totalBlocked: blocked.length,
      totalPlannedPoints: sprintStories.reduce(
        (sum, s) => sum + s.story_points,
        0,
      ),
      totalCompletedPoints: completed.reduce(
        (sum, s) => sum + s.story_points,
        0,
      ),
      totalInjectedPoints: injected.reduce((sum, s) => sum + s.story_points, 0),
      totalSpilloverPoints: spillover.reduce(
        (sum, s) => sum + s.story_points,
        0,
      ),
      totalReworkPoints: rework.reduce((sum, s) => sum + s.story_points, 0),
      avgCycleTime:
        completed.length > 0
          ? +(
              completed.reduce((sum, s) => sum + (s.cycle_time_days || 0), 0) /
              completed.length
            ).toFixed(1)
          : 0,
    };
  }

  return { currentSprint, sprintMetrics };
}

export function getWeeklyRunningAvg(sprintMetrics, field, windowSize = 3) {
  const sprints = SPRINTS_LIST.map((s) => s.name);
  const values = sprints.map((s) => sprintMetrics[s]?.[field] || 0);
  const avgs = [];

  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = values.slice(start, i + 1);
    avgs.push(+(window.reduce((a, b) => a + b, 0) / window.length).toFixed(1));
  }

  return avgs;
}

export function getTrend(sprintMetrics, field) {
  const sprints = SPRINTS_LIST.map((s) => s.name);
  if (sprints.length < 2) return { direction: "neutral", value: 0 };

  const current = sprintMetrics[sprints[sprints.length - 1]]?.[field] || 0;
  const previous = sprintMetrics[sprints[sprints.length - 2]]?.[field] || 0;

  if (previous === 0) return { direction: "neutral", value: 0 };
  const change = +(((current - previous) / previous) * 100).toFixed(1);

  return {
    direction: change > 0 ? "up" : change < 0 ? "down" : "neutral",
    value: Math.abs(change),
  };
}

export function getBurndownData(stories, assignmentGroup) {
  const currentSprint = SPRINTS_LIST[SPRINTS_LIST.length - 1];
  const sprintStories = stories.filter(
    (s) =>
      s.assignment_group === assignmentGroup && s.sprint === currentSprint.name,
  );

  const totalPoints = sprintStories.reduce((sum, s) => sum + s.story_points, 0);
  const start = new Date(currentSprint.start);
  const end = new Date(currentSprint.end);
  const days = Math.ceil((end - start) / 86400000) + 1;
  const idealBurnRate = totalPoints / (days - 1);

  const data = [];
  let remaining = totalPoints;
  let idealRemaining = totalPoints;

  for (let i = 0; i < days; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];
    const dayOfWeek = date.getDay();

    idealRemaining = Math.max(0, totalPoints - idealBurnRate * i);

    // Simulate actual burndown with some variance
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const completedToday = sprintStories.filter(
        (s) => s.resolved_on === dateStr,
      );
      const pointsDone = completedToday.reduce(
        (sum, s) => sum + s.story_points,
        0,
      );
      remaining = Math.max(0, remaining - pointsDone);
    }

    data.push({
      day: `Day ${i + 1}`,
      date: dateStr,
      ideal: +idealRemaining.toFixed(1),
      actual: date <= new Date() ? remaining : null,
    });
  }

  return data;
}

export function getProjectKPIs(stories, assignmentGroup) {
  const groupStories = stories.filter(
    (s) => s.assignment_group === assignmentGroup,
  );

  const projects = [...new Set(groupStories.map((s) => s.project))];

  return projects.map((project) => {
    const projectStories = groupStories.filter((s) => s.project === project);
    const completed = projectStories.filter((s) =>
      ["Closed Complete", "Deployed"].includes(s.state),
    );
    const rework = projectStories.filter(
      (s) => s.is_rework || s.type === "Triage",
    );

    const avgCycleTime =
      completed.length > 0
        ? +(
            completed.reduce((sum, s) => sum + (s.cycle_time_days || 0), 0) /
            completed.length
          ).toFixed(1)
        : 0;

    // Previous sprint cycle time for trend
    const prevSprintCompleted = completed.filter(
      (s) => s.sprint !== SPRINTS_LIST[SPRINTS_LIST.length - 1].name,
    );
    const prevAvgCycleTime =
      prevSprintCompleted.length > 0
        ? +(
            prevSprintCompleted.reduce(
              (sum, s) => sum + (s.cycle_time_days || 0),
              0,
            ) / prevSprintCompleted.length
          ).toFixed(1)
        : avgCycleTime;

    const cycleTimeTrend =
      prevAvgCycleTime > 0
        ? +(
            ((avgCycleTime - prevAvgCycleTime) / prevAvgCycleTime) *
            100
          ).toFixed(1)
        : 0;

    const reworkPercent =
      projectStories.length > 0
        ? +((rework.length / projectStories.length) * 100).toFixed(1)
        : 0;

    const throughput = completed.length;

    const color = projectStories[0]?.project_color || "#6366f1";

    return {
      project,
      color,
      avgCycleTime,
      cycleTimeTrend,
      reworkPercent,
      throughput,
      totalStories: projectStories.length,
    };
  });
}

export function parseExcelToStories(jsonData) {
  return jsonData.map((row, i) => ({
    number:
      row["Number"] || row["number"] || `STR-${String(i + 1).padStart(4, "0")}`,
    short_description:
      row["Short description"] ||
      row["short_description"] ||
      row["Description"] ||
      "",
    assignment_group:
      row["Assignment group"] || row["assignment_group"] || "Unassigned",
    sprint: row["Sprint"] || row["sprint"] || "",
    sprint_start: row["Sprint start"] || row["sprint_start"] || "",
    sprint_end: row["Sprint end"] || row["sprint_end"] || "",
    story_points: Number(row["Story Points"] || row["story_points"] || 0),
    state: row["State"] || row["state"] || "New",
    type: row["Type"] || row["type"] || "Story",
    project: row["Project"] || row["project"] || "Unknown",
    project_color: "#6366f1",
    created_on: row["Created"] || row["created_on"] || "",
    resolved_on: row["Resolved"] || row["resolved_on"] || null,
    blocked: row["Blocked"] === "true" || row["blocked"] === true || false,
    blocked_reason: row["Blocked reason"] || row["blocked_reason"] || null,
    depends_on: row["Depends on"] || row["depends_on"] || null,
    is_injected:
      row["Injected"] === "true" || row["is_injected"] === true || false,
    is_spillover:
      row["Spillover"] === "true" || row["is_spillover"] === true || false,
    is_rework:
      row["Rework"] === "true" ||
      row["is_rework"] === true ||
      row["Type"] === "Triage" ||
      false,
    cycle_time_days:
      Number(row["Cycle time"] || row["cycle_time_days"] || 0) || null,
    dev_complete_date: row["Dev complete"] || row["dev_complete_date"] || null,
    uat_complete_date: row["UAT complete"] || row["uat_complete_date"] || null,
    prod_deploy_date: row["Prod deploy"] || row["prod_deploy_date"] || null,
    priority: row["Priority"] || row["priority"] || "Medium",
  }));
}
