import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import api from "../api/api";
import Layout from "../components/Layout";

function EditLeave() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employee: "", leave_type: "Annual", start_date: "", end_date: "", reason: "", status: "Pending",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => {
    Promise.all([
      api.get(`leave/${id}/`),
      axios.get("http://127.0.0.1:8000/api/employees/"),
    ])
      .then(([leaveRes, empRes]) => {
        setForm(leaveRes.data);
        setEmployees(empRes.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      await api.put(`leave/${id}/`, form);
      navigate("/leave");
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Failed to update");
    } finally { setSaving(false); }
  };

  if (loading) {
    return <Layout title="Edit Leave"><div className="loading-wrap"><div className="spinner" /></div></Layout>;
  }

  return (
    <Layout title="Edit Leave Request" subtitle="Modify leave request details">
      <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
        <div className="card-header"><span className="card-title">Leave Request</span></div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={onSubmit}>
            <div className="form-grid-2">
              <div className="form-group span-2">
                <label className="form-label">Employee</label>
                <select className="form-control form-select" name="employee" value={String(form.employee || '')} onChange={onChange} required>
                  <option value="">Select employee</option>
                  {employees.map((e) => (
                    <option key={e.id} value={String(e.id)}>{e.first_name} {e.last_name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group span-2">
                <label className="form-label">Leave Type</label>
                <select className="form-control form-select" name="leave_type" value={form.leave_type} onChange={onChange}>
                  <option value="Annual">Annual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Emergency">Emergency Leave</option>
                  <option value="Unpaid">Unpaid Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input className="form-control" type="date" name="start_date" value={form.start_date || ''} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">End Date</label>
                <input className="form-control" type="date" name="end_date" value={form.end_date || ''} onChange={onChange} required />
              </div>
              <div className="form-group span-2">
                <label className="form-label">Reason</label>
                <textarea className="form-control" name="reason" value={form.reason || ''} onChange={onChange} rows={3} />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control form-select" name="status" value={form.status} onChange={onChange}>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate("/leave")}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default EditLeave;
