import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useData } from "../context/DataContext";
import { GanttChart } from "../components/GanttChart";

export function ProjectGantt() {
  const { isDataLoaded } = useData();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDataLoaded) navigate("/");
  }, [isDataLoaded, navigate]);

  if (!isDataLoaded) return null;

  return (
    <div className="page gantt-page">
      <div className="page-header">
        <h2>Project Progress</h2>
        <p>Track milestones across Dev Complete, UAT, and Production Deployment</p>
      </div>
      <GanttChart />
    </div>
  );
}
