import { NavLink } from "react-router";
import { useData } from "../context/DataContext";

export function Navbar() {
  const { isDataLoaded, fileName, clearData } = useData();

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <NavLink to="/" className="nav-logo">
          <img src="/logo.svg" alt="EP Observability" className="logo-icon-img" />
          <span className="logo-text">EP Observability Dashboard</span>
        </NavLink>

        {isDataLoaded && (
          <div className="nav-links">
            <NavLink
              to="/gantt"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Gantt Chart
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Sprint Board
            </NavLink>
          </div>
        )}

        <div className="nav-right">
          {isDataLoaded && (
            <>
              <span className="file-badge">{fileName}</span>
              <button className="btn-clear" onClick={clearData}>
                Clear Data
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
