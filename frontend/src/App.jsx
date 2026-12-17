
import { useEffect, useMemo, useState, useCallback } from "react";
import ApplicationForm, { STATUSES } from "./components/ApplicationForm.jsx";
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from "./api.js";

// Format date-only values without timezone conversion
const fmt = (date) => {
  if (!date) return "—";

  const value = String(date).slice(0, 10);
  const [year, month, day] = value.split("-");

  if (!year || !month || !day) return "—";

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const dateKey = (date) => {
  if (!date) return "";

  if (typeof date === "string") return date.slice(0, 10);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const slug = (value) => value.toLowerCase().replace(/\s+/g, "-");

const statusColors = {
  Applied: "#4778e8",
  "Interview Scheduled": "#ed9b42",
  Selected: "#24a36a",
  Rejected: "#e45b68",
};

export default function App() {
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getApplications();

      setApps(Array.isArray(data) ? data : []);
      setError("");
      return true;
    } catch {
      setError("Unable to refresh applications. Please check your server.");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const result = { All: apps.length };

    STATUSES.forEach((status) => {
      result[status] = apps.filter(
        (app) => app.status === status
      ).length;
    });

    return result;
  }, [apps]);

  const visible = useMemo(() => {
    return apps.filter(
      (app) =>
        (filter === "All" || app.status === filter) &&
        `${app.company} ${app.role} ${app.location || ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [apps, filter, search]);

  const upcomingInterviews = useMemo(() => {
    const today = dateKey(new Date());

    return apps
      .filter((app) => {
        if (!app.interviewDate) return false;

        if (
          app.status === "Selected" ||
          app.status === "Rejected"
        ) {
          return false;
        }

        return dateKey(app.interviewDate) >= today;
      })
      .sort((a, b) =>
        dateKey(a.interviewDate).localeCompare(
          dateKey(b.interviewDate)
        )
      );
  }, [apps]);

  async function handleSave(data) {
    if (actionLoading) return;

    setActionLoading(true);

    try {
      if (editing?._id) {
        await updateApplication(editing._id, data);
      } else {
        await createApplication(data);
      }

      setEditing(null);

      const refreshed = await load();

      if (!refreshed) {
        setError(
          "Application saved, but the dashboard could not refresh. Please reload."
        );
      }
    } catch (err) {
      throw new Error(
        err.message || "Unable to save application. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function changeStatus(app, status) {
    if (actionLoading) return;

    setActionLoading(true);

    try {
      await updateApplication(app._id, { status });
      await load();
    } catch {
      setError("Could not update application status. Please try again.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete(app) {
    if (actionLoading) return;

    if (!window.confirm(`Delete your application to ${app.company}?`)) {
      return;
    }

    setActionLoading(true);

    try {
      await deleteApplication(app._id);
      await load();
    } catch {
      setError("Could not delete this application. Please try again.");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">J</div>
          <span>JobTrack</span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <a
          href="#dashboard"
          className="side-link active"
          aria-current="page"
        >
          <span>▦</span> Dashboard
        </a>

        <div className="sidebar-label second-label">YOUR TRACKER</div>

        <a href="#applications" className="side-link">
          <span>▤</span> Applications
          <span className="side-count">{apps.length}</span>
        </a>

        <div className="sidebar-bottom">
          <div className="profile-avatar">JT</div>
          <div>
            <strong>My Workspace</strong>
            <small>Personal job tracker</small>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <div className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> Dashboard
          </div>
          <div className="topbar-right">
            <span className="online-dot"></span>
            <span>All changes synced</span>
          </div>
        </div>

        <section className="welcome-section">
          <div>
            <div className="eyebrow">YOUR CAREER JOURNEY</div>
            <h1>Application Dashboard</h1>
            <p>
              Keep track of every opportunity and move closer to your next role.
            </p>
          </div>

          <button
            className="primary add-button"
            onClick={() => setEditing({})}
            disabled={actionLoading}
          >
            <span>＋</span> Add application
          </button>
        </section>

        {error && (
          <div className="error banner" role="alert">
            {error}
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span>Total applications</span>
              <div className="stat-icon purple">▤</div>
            </div>
            <div className="stat-number">{counts.All}</div>
            <div className="stat-foot">All tracked opportunities</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Applied</span>
              <div className="stat-icon blue">↗</div>
            </div>
            <div className="stat-number">{counts.Applied}</div>
            <div className="stat-foot">Applications submitted</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Interviews</span>
              <div className="stat-icon orange">▣</div>
            </div>
            <div className="stat-number">
              {counts["Interview Scheduled"]}
            </div>
            <div className="stat-foot">Interview opportunities</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Selected</span>
              <div className="stat-icon green">✓</div>
            </div>
            <div className="stat-number">{counts.Selected}</div>
            <div className="stat-foot">Successful applications</div>
          </div>
        </section>

        <section className="analytics-grid">
          <div className="analytics-card">
            <div className="section-heading">
              <div>
                <h2>Application analytics</h2>
                <p>See how your applications are progressing.</p>
              </div>
            </div>

            {STATUSES.map((status) => {
              const count = counts[status] || 0;
              const percentage = apps.length
                ? Math.round((count / apps.length) * 100)
                : 0;

              return (
                <div className="chart-row" key={status}>
                  <div className="chart-label">
                    <span>{status}</span>
                    <strong>{count}</strong>
                  </div>

                  <div
                    className="chart-track"
                    role="progressbar"
                    aria-label={`${status} applications`}
                    aria-valuenow={percentage}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div
                      className="chart-bar"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: statusColors[status],
                      }}
                    />
                  </div>

                  <small>{percentage}%</small>
                </div>
              );
            })}
          </div>

          <div className="analytics-card interview-card">
            <div className="section-heading">
              <div>
                <h2>Upcoming interviews</h2>
                <p>Your next interview opportunities.</p>
              </div>
              <span className="total-pill">
                {upcomingInterviews.length}
              </span>
            </div>

            {upcomingInterviews.length === 0 ? (
              <div className="interview-empty">
                <span>📅</span>
                <p>No upcoming interviews scheduled.</p>
              </div>
            ) : (
              <div className="interview-list">
                {upcomingInterviews.map((app) => (
                  <div className="interview-item" key={app._id}>
                    <div className="interview-date">
                      <strong>
                        {fmt(app.interviewDate).split(" ")[0]}
                      </strong>
                      <small>
                        {fmt(app.interviewDate).split(" ")[1]}
                      </small>
                    </div>

                    <div className="interview-info">
                      <strong>{app.company}</strong>
                      <small>{app.role}</small>
                    </div>

                    <button
                      className="edit-interview"
                      onClick={() => setEditing(app)}
                      disabled={actionLoading}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="applications-section" id="applications">
          <div className="section-heading">
            <div>
              <h2>Your applications</h2>
              <p>Manage and monitor your job opportunities.</p>
            </div>
            <span className="total-pill">{visible.length} results</span>
          </div>

          <div className="toolbar">
            <div className="search-wrap">
              <span>⌕</span>
              <input
                className="search"
                placeholder="Search company, role or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search applications"
              />
            </div>

            <button
              className="clear-filter"
              onClick={() => {
                setFilter("All");
                setSearch("");
              }}
            >
              Reset filters
            </button>
          </div>

          <div className="filter-tabs">
            {["All", ...STATUSES].map((status) => (
              <button
                key={status}
                className={`filter-tab ${filter === status ? "selected" : ""}`}
                onClick={() => setFilter(status)}
                aria-pressed={filter === status}
              >
                {status}
                <span>{counts[status] ?? 0}</span>
              </button>
            ))}
          </div>

          {loading && (
            <div className="empty" role="status">
              Loading your applications...
            </div>
          )}

          {!loading && !error && visible.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>
                {apps.length === 0
                  ? "Start your job search journey"
                  : "No applications found"}
              </h3>
              <p>
                {apps.length === 0
                  ? "Add your first application to start tracking your progress."
                  : "Try changing your search or filter."}
              </p>
              {apps.length === 0 && (
                <button
                  className="primary"
                  onClick={() => setEditing({})}
                  disabled={actionLoading}
                >
                  Add your first application
                </button>
              )}
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div
              className="table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Job applications table. Scroll horizontally to view all columns."
            >
              <table className="application-table">
                <thead>
                  <tr>
                    <th>COMPANY & ROLE</th>
                    <th>LOCATION</th>
                    <th>APPLIED DATE</th>
                    <th>STATUS</th>
                    <th>INTERVIEW</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {visible.map((app) => (
                    <tr key={app._id}>
                      <td>
                        <div className="company-cell">
                          <div
                            className={`company-avatar avatar-${slug(app.status)}`}
                          >
                            {(app.company || "?").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{app.company}</strong>
                            <small>{app.role}</small>
                          </div>
                        </div>
                      </td>

                      <td>{app.location || "—"}</td>
                      <td>{fmt(app.appliedDate)}</td>

                      <td>
                        <select
                          className={`status-select status-${slug(app.status)}`}
                          value={app.status}
                          disabled={actionLoading}
                          onChange={(e) =>
                            changeStatus(app, e.target.value)
                          }
                          aria-label={`Status for ${app.company}`}
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td>{fmt(app.interviewDate)}</td>

                      <td>
                        <div className="table-actions">
                          {app.jobLink && (
                            <a
                              href={app.jobLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open job posting"
                              aria-label={`Open job posting for ${app.company}`}
                            >
                              ↗
                            </a>
                          )}

                          <button
                            onClick={() => setEditing(app)}
                            title="Edit"
                            aria-label={`Edit ${app.company}`}
                            disabled={actionLoading}
                          >
                            ✎
                          </button>

                          <button
                            className="delete-action"
                            onClick={() => handleDelete(app)}
                            title="Delete"
                            aria-label={`Delete ${app.company}`}
                            disabled={actionLoading}
                          >
                            ×
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="footer">
          <span>JobTrack · Your career, organised.</span>
          <span>Built to keep your next opportunity in focus.</span>
        </footer>
      </main>

      {editing && (
        <ApplicationForm
          initial={editing._id ? editing : null}
          onSave={handleSave}
          onCancel={() => {
            if (!actionLoading) setEditing(null);
          }}
        />
      )}
    </div>
  );
}
