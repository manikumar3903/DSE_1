import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Layout from "../components/Layout";

const COLORS = ['#4F46E5','#0EA5E9','#16A34A','#D97706','#7C3AED','#DB2777','#0F766E'];
const avatarColor = (name) => COLORS[(name?.charCodeAt(0) || 0) % COLORS.length];

const statusBadge = (s) => {
  const map = { Active: 'badge-success', Inactive: 'badge-danger', 'On Leave': 'badge-warning' };
  return <span className={`badge ${map[s] || 'badge-gray'}`}>{s || '—'}</span>;
};

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    api.get("employees/")
      .then((r) => { setEmployees(r.data); setLoading(false); })
      .catch(console.error);
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this employee? This cannot be undone.")) return;
    try { await api.delete(`employees/delete/${id}/`); load(); }
    catch (e) { console.error(e); }
  };

  const filtered = employees.filter((e) =>
    `${e.first_name} ${e.last_name} ${e.department} ${e.designation} ${e.employee_code} ${e.email}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout title="Employees" subtitle={`${employees.length} total employees`}>
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              placeholder="Search by name, department…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="toolbar-right">
          <button className="btn btn-primary" onClick={() => navigate("/add")}>
            + Add Employee
          </button>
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
                  <th>Code</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Mobile</th>
                  <th>Date of Joining</th>
                  <th>Salary</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-state-icon">👤</div>
                      <div className="empty-state-text">No employees found</div>
                    </div>
                  </td></tr>
                ) : filtered.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div className="emp-cell">
                        <div className="emp-avatar" style={{ background: avatarColor(emp.first_name) }}>
                          {emp.first_name?.[0]}{emp.last_name?.[0]}
                        </div>
                        <div>
                          <div className="emp-name">{emp.first_name} {emp.last_name}</div>
                          <div className="emp-code">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontWeight: 500 }}>{emp.employee_code}</td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td>{emp.mobile || '—'}</td>
                    <td>{emp.doj}</td>
                    <td style={{ fontWeight: 600 }}>${Number(emp.salary).toLocaleString()}</td>
                    <td>{statusBadge(emp.status)}</td>
                    <td>
                      <div className="action-group">
                        <button className="btn btn-outline btn-sm" onClick={() => navigate(`/employees/edit/${emp.id}`)}>
                          Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(emp.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default EmployeeList;
