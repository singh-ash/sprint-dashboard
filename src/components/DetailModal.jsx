import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { useData } from "../context/DataContext";
import { getBurndownData, getProjectKPIs } from "../utils/dataProcessors";

export function DetailModal({ group, onClose }) {
  const { stories } = useData();

  const burndownData = useMemo(
    () => getBurndownData(stories, group),
    [stories, group]
  );

  const kpis = useMemo(
    () => getProjectKPIs(stories, group),
    [stories, group]
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{group}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Burndown Chart */}
        <div className="modal-section">
          <h3>Sprint Burndown</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={burndownData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="day"
                  stroke="#8b8ba0"
                  fontSize={11}
                  tick={{ fill: "#8b8ba0" }}
                />
                <YAxis
                  stroke="#8b8ba0"
                  fontSize={11}
                  tick={{ fill: "#8b8ba0" }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#1e1e2e",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#e0e0f0",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="ideal"
                  stroke="#6366f1"
                  strokeDasharray="6 3"
                  strokeWidth={2}
                  dot={false}
                  name="Ideal"
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ fill: "#10b981", r: 3 }}
                  connectNulls={false}
                  name="Actual"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="modal-kpis">
          {/* Cycle Time by Project */}
          <div className="kpi-section">
            <h4>⏱ Cycle Time by Project <span className="kpi-subtitle">(avg days + trend)</span></h4>
            <div className="kpi-chart">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={kpis}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    dataKey="project"
                    stroke="#8b8ba0"
                    fontSize={10}
                    tick={{ fill: "#8b8ba0" }}
                    angle={-15}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis stroke="#8b8ba0" fontSize={11} tick={{ fill: "#8b8ba0" }} />
                  <Tooltip
                    contentStyle={{
                      background: "#1e1e2e",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      color: "#e0e0f0",
                    }}
                    formatter={(value) => [`${value} days`, "Avg Cycle Time"]}
                  />
                  <Bar dataKey="avgCycleTime" radius={[4, 4, 0, 0]}>
                    {kpis.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="kpi-trend-row">
                {kpis.map((k) => (
                  <div key={k.project} className="kpi-trend-item">
                    <span className="kpi-project-name">{k.project.replace("Project ", "")}</span>
                    <span
                      className={`kpi-trend ${k.cycleTimeTrend <= 0 ? "positive" : "negative"}`}
                    >
                      {k.cycleTimeTrend <= 0 ? "▼" : "▲"}{" "}
                      {Math.abs(k.cycleTimeTrend)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Rework % by Project */}
          <div className="kpi-section">
            <h4>🔄 Rework by Project <span className="kpi-subtitle">(% quality signal)</span></h4>
            <div className="kpi-chart">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={kpis}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    dataKey="project"
                    stroke="#8b8ba0"
                    fontSize={10}
                    tick={{ fill: "#8b8ba0" }}
                    angle={-15}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis stroke="#8b8ba0" fontSize={11} tick={{ fill: "#8b8ba0" }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      background: "#1e1e2e",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      color: "#e0e0f0",
                    }}
                    formatter={(value) => [`${value}%`, "Rework Rate"]}
                  />
                  <Bar dataKey="reworkPercent" radius={[4, 4, 0, 0]}>
                    {kpis.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.reworkPercent > 15 ? "#ef4444" : entry.reworkPercent > 8 ? "#f59e0b" : "#10b981"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Throughput by Project */}
          <div className="kpi-section">
            <h4>🚀 Throughput by Project <span className="kpi-subtitle">(completed stories)</span></h4>
            <div className="kpi-chart">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={kpis}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    dataKey="project"
                    stroke="#8b8ba0"
                    fontSize={10}
                    tick={{ fill: "#8b8ba0" }}
                    angle={-15}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis stroke="#8b8ba0" fontSize={11} tick={{ fill: "#8b8ba0" }} />
                  <Tooltip
                    contentStyle={{
                      background: "#1e1e2e",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      color: "#e0e0f0",
                    }}
                    formatter={(value) => [value, "Stories Completed"]}
                  />
                  <Bar dataKey="throughput" radius={[4, 4, 0, 0]}>
                    {kpis.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
