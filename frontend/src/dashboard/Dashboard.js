import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const COLORS = ['#4F46E5','#0EA5E9','#16A34A','#D97706','#7C3AED','#DB2777'];
const avatarColor = (name) => COLORS[(name?.charCodeAt(0) || 0) % COLORS.length];

function Dashboard() {
  const [employee, setEmployee] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem("user_id");
    if (!userId) { navigate("/"); return; }

    Promise.all([
      axios.get(`http://127.0.0.1:8000/api/dashboard/${userId}/`),
      axios.get("http://127.0.0.1:8000/api/stats/"),
    ])
      .then(([empRes, statsRes]) => {
        setEmployee(empRes.data);
        setStats(statsRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [navigate]);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  if (loading) {
    return (
      <Layout title="Dashboard" subtitle={today}>
        <div className="loading-wrap"><div className="spinner" /><span className="loading-text">Loading...</span></div>
      </Layout>
    );
  }

  const STATS_CONFIG = [
    { key: "total_employees", label: "Total Employees", icon: "👥", cls: "stat-blue" },
    { key: "present_today",   label: "Present Today",   icon: "✅", cls: "stat-green" },
    { key: "on_leave_today",  label: "On Leave Today",  icon: "🗓", cls: "stat-orange" },
    { key: "total_departments",label: "Departments",    icon: "🏢", cls: "stat-purple" },
  ];

  const QUICK_ACTIONS = [
    { label: "Add New Employee",    path: "/add",            cls: "btn-primary" },
    { label: "Record Attendance",   path: "/attendance/add", cls: "btn-success" },
    { label: "Apply for Leave",     path: "/leave/add",      cls: "btn-warning" },
    { label: "View Payroll",        path: "/payroll",        cls: "btn-outline" },
  ];

  const PROFILE_ROWS = employee ? [
    ["Employee Code", employee.employee_code],
    ["Email",         employee.email],
    ["Department",    employee.department],
    ["Designation",   employee.designation],
    ["Mobile",        employee.mobile || "—"],
    ["Date of Joining", employee.doj],
  ] : [];

  return (
    <Layout title="Dashboard" subtitle={today}>
      {employee && (
        <div className="welcome-card">
          <div
            className="welcome-avatar"
            style={{ background: avatarColor(employee.first_name) }}
          >
            {employee.first_name?.[0]?.toUpperCase()}
          </div>
          <div className="welcome-text">
            <h2>Welcome back, {employee.first_name} {employee.last_name}!</h2>
            <p>{employee.designation} &bull; {employee.department}</p>
          </div>
        </div>
      )}

      {stats && (
        <div className="stats-grid">
          {STATS_CONFIG.map(({ key, label, icon, cls }) => (
            <div key={key} className={`stat-card ${cls}`}>
              <div className="stat-info">
                <h3>{stats[key] ?? 0}</h3>
                <p>{label}</p>
              </div>
              <div className="stat-icon">{icon}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Quick Actions</span></div>
          <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {QUICK_ACTIONS.map((a) => (
              <button
                key={a.path}
                className={`btn ${a.cls}`}
                onClick={() => navigate(a.path)}
                style={{ justifyContent: "flex-start" }}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {employee && (
          <div className="card">
            <div className="card-header"><span className="card-title">My Profile</span></div>
            <div className="card-body">
              <table style={{ width: "100%", fontSize: 13.5 }}>
                <tbody>
                  {PROFILE_ROWS.map(([k, v]) => (
                    <tr key={k}>
                      <td style={{ color: "var(--text-muted)", paddingBottom: 10, width: "42%", fontWeight: 500 }}>{k}</td>
                      <td style={{ paddingBottom: 10, fontWeight: 500 }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Dashboard;
