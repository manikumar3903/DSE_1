import { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";

const COLORS = ['#4F46E5','#0EA5E9','#16A34A','#D97706','#7C3AED','#DB2777','#0F766E'];
const avatarColor = (name) => COLORS[(name?.charCodeAt(0) || 0) % COLORS.length];

function DepartmentView() {
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected]   = useState(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/employees/")
      .then((r) => { setEmployees(r.data); setLoading(false); })
      .catch(console.error);
  }, []);

  const depts = employees.reduce((acc, e) => {
    const d = e.department || "Other";
    if (!acc[d]) acc[d] = [];
    acc[d].push(e);
    return acc;
  }, {});

  const deptList = Object.entries(depts).sort((a, b) => b[1].length - a[1].length);
  const currentDept = selected ? depts[selected] : null;

  const CARD_COLORS = ['#4F46E5','#0EA5E9','#16A34A','#D97706','#7C3AED','#DB2777','#0F766E'];

  return (
    <Layout title="Departments" subtitle={`${deptList.length} departments · ${employees.length} total employees`}>
      {loading ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: selected ? "300px 1fr" : "1fr", gap: 20 }}>
          <div>
            <div className="dept-grid" style={{ gridTemplateColumns: selected ? "1fr" : "repeat(3,1fr)" }}>
              {deptList.map(([name, emps], idx) => (
                <div
                  key={name}
                  className="dept-card"
                  onClick={() => setSelected(selected === name ? null : name)}
                  style={{
                    cursor: "pointer",
                    borderColor: selected === name ? "var(--primary)" : "var(--border)",
                    boxShadow: selected === name ? "0 0 0 2px var(--primary-light)" : "var(--shadow-sm)",
                  }}
                >
                  <div style={{
                    display: "flex", alignItems: "center", gap: 8, marginBottom: 10,
                  }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: CARD_COLORS[idx % CARD_COLORS.length],
                    }} />
                    <span className="dept-card-name" style={{ marginBottom: 0 }}>{name}</span>
                  </div>
                  <div className="dept-count">{emps.length}</div>
                  <div className="dept-label">employee{emps.length !== 1 ? 's' : ''}</div>
                </div>
              ))}
            </div>
          </div>

          {selected && currentDept && (
            <div className="card">
              <div className="card-header">
                <span className="card-title">{selected} ({currentDept.length})</span>
                <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>✕ Close</button>
              </div>
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Designation</th>
                      <th>Status</th>
                      <th>Email</th>
                      <th>Mobile</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentDept.map((emp) => (
                      <tr key={emp.id}>
                        <td>
                          <div className="emp-cell">
                            <div
                              className="emp-avatar"
                              style={{ background: avatarColor(emp.first_name), width: 30, height: 30, fontSize: 11 }}
                            >
                              {emp.first_name?.[0]}{emp.last_name?.[0]}
                            </div>
                            <span className="emp-name">{emp.first_name} {emp.last_name}</span>
                          </div>
                        </td>
                        <td>{emp.designation}</td>
                        <td>
                          <span className={`badge ${emp.status === 'Active' ? 'badge-success' : 'badge-gray'}`}>
                            {emp.status || '—'}
                          </span>
                        </td>
                        <td style={{ color: "var(--text-muted)", fontSize: 13 }}>{emp.email}</td>
                        <td style={{ color: "var(--text-muted)", fontSize: 13 }}>{emp.mobile || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}

export default DepartmentView;
