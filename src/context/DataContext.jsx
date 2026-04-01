import { createContext, useContext, useState } from "react";
import { sampleStories, sampleProjectMilestones } from "../data/sampleData";

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [stories, setStories] = useState([]);
  const [projectMilestones, setProjectMilestones] = useState([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [fileName, setFileName] = useState("");

  const loadSampleData = () => {
    setStories(sampleStories);
    setProjectMilestones(sampleProjectMilestones);
    setIsDataLoaded(true);
    setFileName("sample-data.xlsx");
  };

  const loadExcelData = (data, name) => {
    setStories(data);
    setProjectMilestones(sampleProjectMilestones);
    setIsDataLoaded(true);
    setFileName(name);
  };

  const clearData = () => {
    setStories([]);
    setProjectMilestones([]);
    setIsDataLoaded(false);
    setFileName("");
  };

  return (
    <DataContext.Provider
      value={{
        stories,
        projectMilestones,
        isDataLoaded,
        fileName,
        loadSampleData,
        loadExcelData,
        clearData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
