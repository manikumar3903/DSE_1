import { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";

const COLORS = ['#4F46E5','#0EA5E9','#16A34A','#D97706','#7C3AED','#DB2777','#0F766E'];
const avatarColor = (name) => COLORS[(name?.charCodeAt(0) || 0) % COLORS.length];

function PayrollView() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch]       = useState("");
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/employees/")
      .then((r) => { setEmployees(r.data); setLoading(false); })
      .catch(console.error);
  }, []);

  const active       = employees.filter((e) => e.status !== "Inactive");
  const totalMonthly = active.reduce((s, e) => s + Number(e.salary || 0), 0);
  const avgSalary    = active.length ? totalMonthly / active.length : 0;

  const deptPayroll = employees.reduce((acc, e) => {
    const dept = e.department || "Other";
    acc[dept] = (acc[dept] || 0) + Number(e.salary || 0);
    return acc;
  }, {});

  const filtered = employees.filter((e) =>
    `${e.first_name} ${e.last_name} ${e.department}`.toLowerCase().includes(search.toLowerCase())
  );

  const STATS = [
    { label: "Monthly Payroll",  value: `$${totalMonthly.toLocaleString()}`,                cls: "stat-blue",   icon: "💳" },
    { label: "Active Employees", value: active.length,                                       cls: "stat-green",  icon: "👥" },
    { label: "Average Salary",   value: `$${Math.round(avgSalary).toLocaleString()}`,        cls: "stat-purple", icon: "📊" },
    { label: "Annual Payroll",   value: `$${(totalMonthly * 12).toLocaleString()}`,          cls: "stat-orange", icon: "📅" },
  ];

  return (
    <Layout title="Payroll" subtitle="Salary overview and payroll management">
      <div className="stats-grid">
        {STATS.map(({ label, value, cls, icon }) => (
          <div key={label} className={`stat-card ${cls}`}>
            <div className="stat-info"><h3>{value}</h3><p>{label}</p></div>
            <div className="stat-icon">{icon}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
        <div>
          <div className="toolbar">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                placeholder="Search employees…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="card">
            {loading ? (
              <div className="loading-wrap"><div className="spinner" /></div>
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Designation</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Monthly Salary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((emp) => (
                      <tr key={emp.id}>
                        <td>
                          <div className="emp-cell">
                            <div className="emp-avatar" style={{ background: avatarColor(emp.first_name) }}>
                              {emp.first_name?.[0]}{emp.last_name?.[0]}
                            </div>
                            <div>
                              <div className="emp-name">{emp.first_name} {emp.last_name}</div>
                              <div className="emp-code">{emp.employee_code}</div>
                            </div>
                          </div>
                        </td>
                        <td>{emp.department}</td>
                        <td>{emp.designation}</td>
                        <td>
                          <span className={`badge ${emp.status === 'Active' ? 'badge-success' : 'badge-gray'}`}>
                            {emp.status || 'Active'}
                          </span>
                        </td>
                        <td style={{ textAlign: "right", fontWeight: 600 }}>
                          ${Number(emp.salary).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {filtered.length > 0 && (
                    <tfoot>
                      <tr style={{ background: "#F8FAFC" }}>
                        <td colSpan={4} style={{ padding: "12px 16px", fontWeight: 600, color: "var(--text-2)" }}>
                          Total ({filtered.length} employees)
                        </td>
                        <td style={{ textAlign: "right", padding: "12px 16px", fontWeight: 700, color: "var(--primary)" }}>
                          ${filtered.reduce((s, e) => s + Number(e.salary || 0), 0).toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">By Department</span></div>
          <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {Object.entries(deptPayroll)
              .sort((a, b) => b[1] - a[1])
              .map(([dept, total]) => (
                <div key={dept}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{dept}</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>${total.toLocaleString()}</span>
                  </div>
                  <div style={{ height: 5, background: "#F1F5F9", borderRadius: 3 }}>
                    <div style={{
                      height: "100%", background: "var(--primary)", borderRadius: 3,
                      width: `${totalMonthly ? Math.min(100, (total / totalMonthly) * 100) : 0}%`,
                    }} />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default PayrollView;
