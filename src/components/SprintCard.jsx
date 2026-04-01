import { useMemo } from "react";
import { useData } from "../context/DataContext";
import {
  getSprintMetrics,
  getWeeklyRunningAvg,
  getTrend,
} from "../utils/dataProcessors";

function TrendIndicator({ trend, invertColors = false }) {
  if (trend.direction === "neutral")
    return <span className="trend neutral">—</span>;

  const isPositive = invertColors
    ? trend.direction === "down"
    : trend.direction === "up";

  return (
    <span className={`trend ${isPositive ? "positive" : "negative"}`}>
      {trend.direction === "up" ? "▲" : "▼"} {trend.value}%
    </span>
  );
}

export function SprintCard({ group, showPoints, onClick }) {
  const { stories } = useData();

  const { currentSprint, sprintMetrics } = useMemo(
    () => getSprintMetrics(stories, group),
    [stories, group]
  );

  const current = sprintMetrics[currentSprint] || {};
  const suffix = showPoints ? "Points" : "Count";
  const val = (field) =>
    showPoints ? current[`${field}Points`] || 0 : current[field] || 0;

  const completedAvg = useMemo(
    () =>
      getWeeklyRunningAvg(
        sprintMetrics,
        showPoints ? "totalCompletedPoints" : "totalCompleted"
      ),
    [sprintMetrics, showPoints]
  );

  const plannedTrend = getTrend(
    sprintMetrics,
    showPoints ? "totalPlannedPoints" : "totalPlanned"
  );
  const completedTrend = getTrend(
    sprintMetrics,
    showPoints ? "totalCompletedPoints" : "totalCompleted"
  );
  const injectedTrend = getTrend(
    sprintMetrics,
    showPoints ? "totalInjectedPoints" : "totalInjected"
  );
  const spilloverTrend = getTrend(
    sprintMetrics,
    showPoints ? "totalSpilloverPoints" : "totalSpillover"
  );
  const reworkTrend = getTrend(
    sprintMetrics,
    showPoints ? "totalReworkPoints" : "totalRework"
  );

  const lastAvg = completedAvg[completedAvg.length - 1] || 0;

  // Velocity (completion rate)
  const velocity =
    current.totalPlanned > 0
      ? Math.round((current.totalCompleted / current.totalPlanned) * 100)
      : 0;

  return (
    <div className="sprint-card" onClick={onClick}>
      <div className="card-header">
        <h3 className="card-group-name">{group}</h3>
        <span className="card-sprint-badge">{currentSprint}</span>
      </div>

      <div className="card-velocity">
        <div className="velocity-bar-bg">
          <div
            className="velocity-bar-fill"
            style={{
              width: `${Math.min(velocity, 100)}%`,
              background:
                velocity >= 75
                  ? "#10b981"
                  : velocity >= 50
                    ? "#f59e0b"
                    : "#ef4444",
            }}
          />
        </div>
        <span className="velocity-text">{velocity}% complete</span>
      </div>

      <div className="card-metrics">
        <div className="metric-row">
          <span className="metric-label">📋 Planned</span>
          <span className="metric-value">{val("totalPlanned")}</span>
          <TrendIndicator trend={plannedTrend} />
        </div>
        <div className="metric-row">
          <span className="metric-label">✅ Completed</span>
          <span className="metric-value completed">{val("totalCompleted")}</span>
          <TrendIndicator trend={completedTrend} />
        </div>
        <div className="metric-row">
          <span className="metric-label">💉 Injected</span>
          <span className="metric-value injected">{val("totalInjected")}</span>
          <TrendIndicator trend={injectedTrend} invertColors />
        </div>
        <div className="metric-row">
          <span className="metric-label">♻️ Spillover</span>
          <span className="metric-value spillover">{val("totalSpillover")}</span>
          <TrendIndicator trend={spilloverTrend} invertColors />
        </div>
        <div className="metric-row">
          <span className="metric-label">🔄 Rework/Triage</span>
          <span className="metric-value rework">{val("totalRework")}</span>
          <TrendIndicator trend={reworkTrend} invertColors />
        </div>
      </div>

      <div className="card-footer">
        <span className="running-avg">
          Avg Velocity: <strong>{lastAvg}</strong> {suffix.toLowerCase()}/sprint
        </span>
      </div>
    </div>
  );
}
