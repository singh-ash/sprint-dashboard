import { useCallback, useState } from "react";
import { useData } from "../context/DataContext";
import { parseExcelToStories } from "../utils/dataProcessors";

export function FileUpload() {
  const { loadExcelData, loadSampleData } = useData();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;

      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
      ];
      const validExtensions = [".xlsx", ".xls"];
      const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

      if (!validTypes.includes(file.type) && !validExtensions.includes(ext)) {
        setError("Please upload a valid Excel file (.xlsx or .xls)");
        return;
      }

      setError("");
      setIsProcessing(true);

      try {
        const XLSX = await import("xlsx");
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          setError("The uploaded file contains no data.");
          setIsProcessing(false);
          return;
        }

        const stories = parseExcelToStories(jsonData);
        loadExcelData(stories, file.name);
      } catch (err) {
        setError("Failed to parse Excel file. Please check the format.");
        console.error("Excel parse error:", err);
      } finally {
        setIsProcessing(false);
      }
    },
    [loadExcelData]
  );

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const onFileInput = (e) => {
    handleFile(e.target.files[0]);
  };

  return (
    <div className="upload-container">
      <div className="upload-hero">
        <h1>Sprint & Story Analytics</h1>
        <p>Upload your scrum data to visualize project progress, sprint velocity, and team performance</p>
      </div>

      <div
        className={`upload-dropzone ${isDragging ? "dragging" : ""} ${isProcessing ? "processing" : ""}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        {isProcessing ? (
          <div className="upload-processing">
            <div className="spinner" />
            <p>Processing your data...</p>
          </div>
        ) : (
          <>
            <div className="upload-icon">📁</div>
            <h3>Drag & Drop your Excel file here</h3>
            <p>or</p>
            <label className="upload-btn">
              Browse Files
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={onFileInput}
                hidden
              />
            </label>
            <span className="upload-hint">Supports .xlsx and .xls files</span>
          </>
        )}
      </div>

      {error && <div className="upload-error">{error}</div>}

      <div className="upload-divider">
        <span>OR</span>
      </div>

      <button className="btn-sample" onClick={loadSampleData}>
        🎲 Load Sample Data
      </button>
      <p className="sample-hint">
        Try with pre-loaded sample data featuring 6 teams, 5 projects, and 6 sprints
      </p>

      <div className="upload-features">
        <div className="feature-card">
          <span className="feature-icon">📈</span>
          <h4>Gantt Chart</h4>
          <p>Track project milestones with Dev, UAT, and Deployment phases</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">🏃</span>
          <h4>Sprint Board</h4>
          <p>View team velocity, burndown charts, and sprint KPIs</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">📊</span>
          <h4>Analytics</h4>
          <p>Cycle time, throughput, and rework trends by project</p>
        </div>
      </div>
    </div>
  );
}
