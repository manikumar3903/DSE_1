import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Layout from "../components/Layout";

const statusBadge = (s) => {
  const map = { Approved: 'badge-success', Rejected: 'badge-danger', Pending: 'badge-warning' };
  return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
};

function LeaveList() {
  const [leaves, setLeaves]         = useState([]);
  const [search, setSearch]         = useState("");
  const [filterStatus, setFilter]   = useState("All");
  const [loading, setLoading]       = useState(true);
  const navigate = useNavigate();

  const load = () => {
    api.get("leave/")
      .then((r) => { setLeaves(r.data); setLoading(false); })
      .catch(console.error);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try { await api.patch(`leave/${id}/`, { status }); load(); }
    catch (e) { console.error(e); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this leave request?")) return;
    await api.delete(`leave/${id}/`);
    load();
  };

  const filtered = leaves.filter((l) => {
    const matchSearch = (l.employee_name || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || l.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <Layout title="Leave Management" subtitle="Track and manage employee leave requests">
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              placeholder="Search by employee…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-control form-select"
            value={filterStatus}
            onChange={(e) => setFilter(e.target.value)}
            style={{ width: 155 }}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <div className="toolbar-right">
          <button className="btn btn-primary" onClick={() => navigate("/leave/add")}>
            + Apply Leave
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
                  <th>Leave Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-state-icon">🗓</div>
                      <div className="empty-state-text">No leave requests found</div>
                    </div>
                  </td></tr>
                ) : filtered.map((l) => {
                  const days = l.start_date && l.end_date
                    ? Math.ceil((new Date(l.end_date) - new Date(l.start_date)) / 86400000) + 1
                    : '—';
                  return (
                    <tr key={l.id}>
                      <td style={{ fontWeight: 500 }}>{l.employee_name}</td>
                      <td><span className="badge badge-info">{l.leave_type}</span></td>
                      <td>{l.start_date}</td>
                      <td>{l.end_date}</td>
                      <td><span className="badge badge-gray">{days}{typeof days === 'number' ? 'd' : ''}</span></td>
                      <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {l.reason}
                      </td>
                      <td>{statusBadge(l.status)}</td>
                      <td>
                        <div className="action-group">
                          {l.status === 'Pending' && (
                            <>
                              <button className="btn btn-success btn-sm" onClick={() => updateStatus(l.id, 'Approved')}>✓ Approve</button>
                              <button className="btn btn-danger  btn-sm" onClick={() => updateStatus(l.id, 'Rejected')}>✗ Reject</button>
                            </>
                          )}
                          <button className="btn btn-outline btn-sm" onClick={() => navigate(`/leave/edit/${l.id}`)}>Edit</button>
                          <button className="btn btn-ghost  btn-sm" onClick={() => remove(l.id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default LeaveList;
