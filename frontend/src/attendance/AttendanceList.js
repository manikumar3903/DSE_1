import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAttendance, deleteAttendance } from "../services/attendanceService";
import Layout from "../components/Layout";

const statusBadge = (s) => {
  const map = { Present: 'badge-success', Absent: 'badge-danger', Leave: 'badge-warning' };
  return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
};

function AttendanceList() {
  const [attendance, setAttendance]   = useState([]);
  const [search, setSearch]           = useState("");
  const [filterStatus, setFilter]     = useState("All");
  const [loading, setLoading]         = useState(true);
  const navigate = useNavigate();

  const load = () => {
    getAttendance()
      .then((r) => { setAttendance(r.data); setLoading(false); })
      .catch(console.error);
  };

  useEffect(() => { load(); }, []);

  const remove = (id) => {
    if (!window.confirm("Delete this attendance record?")) return;
    deleteAttendance(id).then(load);
  };

  const filtered = attendance.filter((a) => {
    const q = search.toLowerCase();
    const matchSearch = (a.name || "").toLowerCase().includes(q) || String(a.id).includes(q);
    const matchStatus = filterStatus === "All" || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <Layout title="Attendance" subtitle="Daily attendance records">
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-control form-select"
            value={filterStatus}
            onChange={(e) => setFilter(e.target.value)}
            style={{ width: 145 }}
          >
            <option value="All">All Status</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Leave">Leave</option>
          </select>
        </div>
        <div className="toolbar-right">
          <button className="btn btn-primary" onClick={() => navigate("/attendance/add")}>
            + Add Record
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
                  <th>#</th>
                  <th>Employee Name</th>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">📋</div>
                      <div className="empty-state-text">No records found</div>
                    </div>
                  </td></tr>
                ) : filtered.map((item) => (
                  <tr key={item.id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{item.id}</td>
                    <td style={{ fontWeight: 500 }}>{item.name || `Employee #${item.employee}`}</td>
                    <td>{item.attendance_date}</td>
                    <td>{item.check_in || '—'}</td>
                    <td>{item.check_out || '—'}</td>
                    <td>{statusBadge(item.status)}</td>
                    <td>
                      <div className="action-group">
                        <button className="btn btn-outline btn-sm" onClick={() => navigate(`/attendance/edit/${item.id}`)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(item.id)}>Delete</button>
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

export default AttendanceList;
