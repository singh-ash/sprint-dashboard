import { useState, useMemo } from "react";
import { useData } from "../context/DataContext";

const MILESTONE_LABELS = {
  dev_complete: "Dev Complete",
  uat_complete: "UAT Complete",
  prod_deployment: "Prod Deployment",
};

const MILESTONE_COLORS = {
  dev_complete: { bar: "#6366f1", bg: "rgba(99,102,241,0.15)" },
  uat_complete: { bar: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  prod_deployment: { bar: "#10b981", bg: "rgba(16,185,129,0.15)" },
};

const FILTERS = [
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "quarter", label: "This Quarter" },
  { key: "all", label: "All" },
];

function getDateRange(filter) {
  const now = new Date("2026-03-26");
  let start, end;

  switch (filter) {
    case "week": {
      const day = now.getDay();
      start = new Date(now);
      start.setDate(now.getDate() - day + 1);
      end = new Date(start);
      end.setDate(start.getDate() + 6);
      break;
    }
    case "month":
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      break;
    case "quarter": {
      const qMonth = Math.floor(now.getMonth() / 3) * 3;
      start = new Date(now.getFullYear(), qMonth, 1);
      end = new Date(now.getFullYear(), qMonth + 3, 0);
      break;
    }
    default:
      start = new Date("2026-01-01");
      end = new Date("2026-04-30");
  }

  return { start, end };
}

function generateTimeLabels(start, end) {
  const labels = [];
  const d = new Date(start);
  while (d <= end) {
    labels.push({
      date: new Date(d),
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    });
    d.setDate(d.getDate() + 7);
  }
  return labels;
}

function dateToPx(date, rangeStart, totalDays, chartWidth) {
  const dayOffset = (new Date(date) - rangeStart) / 86400000;
  return (dayOffset / totalDays) * chartWidth;
}

export function GanttChart() {
  const { projectMilestones, stories } = useData();
  const [filter, setFilter] = useState("quarter");
  const [hoveredBar, setHoveredBar] = useState(null);

  const { start: rangeStart, end: rangeEnd } = useMemo(
    () => getDateRange(filter),
    [filter]
  );

  const totalDays = useMemo(
    () => Math.ceil((rangeEnd - rangeStart) / 86400000),
    [rangeStart, rangeEnd]
  );

  const timeLabels = useMemo(
    () => generateTimeLabels(rangeStart, rangeEnd),
    [rangeStart, rangeEnd]
  );

  const chartWidth = 900;
  const rowHeight = 44;
  const headerHeight = 50;
  const projectHeaderHeight = 36;

  const todayX = dateToPx(new Date("2026-03-26"), rangeStart, totalDays, chartWidth);

  // Build blocked stories per project
  const blockedByProject = useMemo(() => {
    const map = {};
    stories
      .filter((s) => s.blocked)
      .forEach((s) => {
        if (!map[s.project]) map[s.project] = [];
        map[s.project].push(s);
      });
    return map;
  }, [stories]);

  const totalChartHeight =
    headerHeight +
    projectMilestones.length * (projectHeaderHeight + 3 * rowHeight + 16);

  return (
    <div className="gantt-wrapper">
      <div className="gantt-controls">
        <div className="gantt-filters">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-btn ${filter === f.key ? "active" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="gantt-legend">
        {Object.entries(MILESTONE_LABELS).map(([key, label]) => (
          <div key={key} className="legend-item">
            <span
              className="legend-dot"
              style={{ background: MILESTONE_COLORS[key].bar }}
            />
            {label}
          </div>
        ))}
        <div className="legend-item">
          <span className="legend-dot legend-blocked" />
          Blocked
        </div>
        <div className="legend-item">
          <span className="legend-line" />
          Today
        </div>
      </div>

      <div className="gantt-scroll">
        <div className="gantt-chart" style={{ minWidth: chartWidth + 240 }}>
          {/* Left labels */}
          <div className="gantt-labels" style={{ width: 240 }}>
            <div className="gantt-header-label" style={{ height: headerHeight }}>
              Project / Milestone
            </div>
            {projectMilestones.map((project) => (
              <div key={project.name} className="gantt-project-group">
                <div
                  className="gantt-project-label"
                  style={{ height: projectHeaderHeight }}
                >
                  <span
                    className="project-dot"
                    style={{ background: project.color }}
                  />
                  {project.name}
                  {project.blocked_stories > 0 && (
                    <span className="blocked-badge">
                      {project.blocked_stories} blocked
                    </span>
                  )}
                </div>
                {Object.entries(MILESTONE_LABELS).map(([key, label]) => (
                  <div
                    key={key}
                    className="gantt-milestone-label"
                    style={{ height: rowHeight }}
                  >
                    {label}
                    <span className="progress-text">
                      {project.milestones[key].progress}%
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Chart area */}
          <div className="gantt-area" style={{ width: chartWidth }}>
            <svg width={chartWidth} height={totalChartHeight}>
              {/* Time header */}
              <g className="gantt-time-header">
                {timeLabels.map((tl, i) => {
                  const x = dateToPx(
                    tl.date,
                    rangeStart,
                    totalDays,
                    chartWidth
                  );
                  return (
                    <g key={i}>
                      <line
                        x1={x}
                        y1={headerHeight}
                        x2={x}
                        y2={totalChartHeight}
                        stroke="rgba(255,255,255,0.06)"
                        strokeDasharray="4,4"
                      />
                      <text
                        x={x + 4}
                        y={headerHeight - 12}
                        fill="#8b8ba0"
                        fontSize="11"
                      >
                        {tl.label}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Today line */}
              {todayX >= 0 && todayX <= chartWidth && (
                <line
                  x1={todayX}
                  y1={0}
                  x2={todayX}
                  y2={totalChartHeight}
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeDasharray="6,3"
                />
              )}

              {/* Project rows */}
              {projectMilestones.map((project, pi) => {
                const projectY =
                  headerHeight +
                  pi * (projectHeaderHeight + 3 * rowHeight + 16);

                return (
                  <g key={project.name}>
                    {/* Project header bg */}
                    <rect
                      x={0}
                      y={projectY}
                      width={chartWidth}
                      height={projectHeaderHeight}
                      fill="rgba(255,255,255,0.03)"
                    />

                    {/* Milestone bars */}
                    {Object.entries(project.milestones).map(
                      ([key, milestone], mi) => {
                        const barY =
                          projectY +
                          projectHeaderHeight +
                          mi * rowHeight +
                          8;
                        const barHeight = rowHeight - 16;

                        const plannedStartX = dateToPx(
                          milestone.planned_start,
                          rangeStart,
                          totalDays,
                          chartWidth
                        );
                        const plannedEndX = dateToPx(
                          milestone.planned_end,
                          rangeStart,
                          totalDays,
                          chartWidth
                        );
                        const barWidth = Math.max(
                          4,
                          plannedEndX - plannedStartX
                        );
                        const progressWidth =
                          barWidth * (milestone.progress / 100);

                        const isHovered =
                          hoveredBar === `${project.name}-${key}`;

                        return (
                          <g
                            key={key}
                            onMouseEnter={() =>
                              setHoveredBar(`${project.name}-${key}`)
                            }
                            onMouseLeave={() => setHoveredBar(null)}
                            style={{ cursor: "pointer" }}
                          >
                            {/* Background bar */}
                            <rect
                              x={Math.max(0, plannedStartX)}
                              y={barY}
                              width={barWidth}
                              height={barHeight}
                              rx={6}
                              fill={MILESTONE_COLORS[key].bg}
                              stroke={
                                isHovered
                                  ? MILESTONE_COLORS[key].bar
                                  : "transparent"
                              }
                              strokeWidth={1.5}
                            />

                            {/* Progress bar */}
                            <rect
                              x={Math.max(0, plannedStartX)}
                              y={barY}
                              width={Math.min(progressWidth, barWidth)}
                              height={barHeight}
                              rx={6}
                              fill={MILESTONE_COLORS[key].bar}
                              opacity={0.85}
                            />

                            {/* Progress text */}
                            {barWidth > 60 && (
                              <text
                                x={Math.max(0, plannedStartX) + barWidth / 2}
                                y={barY + barHeight / 2 + 4}
                                textAnchor="middle"
                                fill="#fff"
                                fontSize="11"
                                fontWeight="600"
                              >
                                {milestone.progress}%
                              </text>
                            )}

                            {/* Tooltip */}
                            {isHovered && (
                              <g>
                                <rect
                                  x={Math.max(0, plannedStartX)}
                                  y={barY - 30}
                                  width={180}
                                  height={24}
                                  rx={4}
                                  fill="#1e1e2e"
                                  stroke="rgba(255,255,255,0.1)"
                                />
                                <text
                                  x={Math.max(0, plannedStartX) + 8}
                                  y={barY - 14}
                                  fill="#e0e0f0"
                                  fontSize="11"
                                >
                                  {milestone.planned_start} → {milestone.planned_end}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      }
                    )}

                    {/* Blocked indicators */}
                    {blockedByProject[project.name]?.slice(0, 3).map(
                      (story, bi) => {
                        const bx = dateToPx(
                          story.created_on,
                          rangeStart,
                          totalDays,
                          chartWidth
                        );
                        const by =
                          projectY + projectHeaderHeight + 3 * rowHeight - 4;
                        if (bx < 0 || bx > chartWidth) return null;
                        return (
                          <g key={bi}>
                            <circle
                              cx={bx + bi * 18}
                              cy={by}
                              r={6}
                              fill="#ef4444"
                              opacity={0.9}
                            />
                            <text
                              x={bx + bi * 18}
                              y={by + 3.5}
                              textAnchor="middle"
                              fill="#fff"
                              fontSize="8"
                              fontWeight="bold"
                            >
                              !
                            </text>
                          </g>
                        );
                      }
                    )}
                  </g>
                );
              })}


            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
