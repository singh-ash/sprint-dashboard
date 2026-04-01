import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useData } from "../context/DataContext";
import { FileUpload } from "../components/FileUpload";

export function Upload() {
  const { isDataLoaded } = useData();
  const navigate = useNavigate();

  useEffect(() => {
    if (isDataLoaded) {
      navigate("/dashboard");
    }
  }, [isDataLoaded, navigate]);

  return (
    <div className="page upload-page">
      <FileUpload />
    </div>
  );
}
