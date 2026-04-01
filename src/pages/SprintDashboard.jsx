import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { useData } from "../context/DataContext";
import { ASSIGNMENT_GROUPS_LIST, SPRINTS_LIST } from "../data/sampleData";
import { SprintCard } from "../components/SprintCard";
import { DetailModal } from "../components/DetailModal";
import { getSprintMetrics } from "../utils/dataProcessors";

function SprintListRow({ group, showPoints, onClick }) {
  const { stories } = useData();
  const { currentSprint, sprintMetrics } = useMemo(
    () => getSprintMetrics(stories, group),
    [stories, group]
  );

  const current = sprintMetrics[currentSprint] || {};
  const val = (field) =>
    showPoints ? current[`${field}Points`] || 0 : current[field] || 0;

  const velocity =
    current.totalPlanned > 0
      ? Math.round((current.totalCompleted / current.totalPlanned) * 100)
      : 0;

  return (
    <tr className="list-row" onClick={onClick}>
      <td className="list-group">{group}</td>
      <td>{currentSprint}</td>
      <td>{val("totalPlanned")}</td>
      <td className="text-green">{val("totalCompleted")}</td>
      <td className="text-yellow">{val("totalInjected")}</td>
      <td className="text-orange">{val("totalSpillover")}</td>
      <td className="text-red">{val("totalRework")}</td>
      <td>
        <div className="list-velocity">
          <div className="velocity-bar-bg small">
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
          <span>{velocity}%</span>
        </div>
      </td>
    </tr>
  );
}

export function SprintDashboard() {
  const { isDataLoaded, stories } = useData();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState("grid");
  const [showPoints, setShowPoints] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);

  useEffect(() => {
    if (!isDataLoaded) navigate("/");
  }, [isDataLoaded, navigate]);

  const groups = useMemo(() => {
    const fromData = [...new Set(stories.map((s) => s.assignment_group))];
    return fromData.length > 0 ? fromData : ASSIGNMENT_GROUPS_LIST;
  }, [stories]);

  if (!isDataLoaded) return null;

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <div>
          <h2>EP Observability Dashboard</h2>
          <p>
            Team performance across {groups.length} assignment groups &bull;{" "}
            {SPRINTS_LIST[SPRINTS_LIST.length - 1].name}
          </p>
        </div>
        <div className="dashboard-controls">
          <div className="toggle-group">
            <button
              className={`toggle-btn ${!showPoints ? "active" : ""}`}
              onClick={() => setShowPoints(false)}
            >
              Count
            </button>
            <button
              className={`toggle-btn ${showPoints ? "active" : ""}`}
              onClick={() => setShowPoints(true)}
            >
              Points
            </button>
          </div>
          <div className="toggle-group">
            <button
              className={`toggle-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
            >
              ▦ Grid
            </button>
            <button
              className={`toggle-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
            >
              ☰ List
            </button>
          </div>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="cards-grid">
          {groups.map((group) => (
            <SprintCard
              key={group}
              group={group}
              showPoints={showPoints}
              onClick={() => setSelectedGroup(group)}
            />
          ))}
        </div>
      ) : (
        <div className="list-container">
          <table className="sprint-table">
            <thead>
              <tr>
                <th>Assignment Group</th>
                <th>Sprint</th>
                <th>Planned</th>
                <th>Completed</th>
                <th>Injected</th>
                <th>Spillover</th>
                <th>Rework</th>
                <th>Velocity</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <SprintListRow
                  key={group}
                  group={group}
                  showPoints={showPoints}
                  onClick={() => setSelectedGroup(group)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedGroup && (
        <DetailModal
          group={selectedGroup}
          onClose={() => setSelectedGroup(null)}
        />
      )}
    </div>
  );
}
