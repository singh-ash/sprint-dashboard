import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { DataProvider } from "./context/DataContext";
import { Navbar } from "./components/Navbar";
import { Upload } from "./pages/Upload";
import { ProjectGantt } from "./pages/ProjectGantt";
import { SprintDashboard } from "./pages/SprintDashboard";

function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <div className="app">
          <Navbar />
          <Routes>
            <Route path="/" element={<Upload />} />
            <Route path="/gantt" element={<ProjectGantt />} />
            <Route path="/dashboard" element={<SprintDashboard />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
