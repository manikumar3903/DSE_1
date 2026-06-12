import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

function AddLeave() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employee: "", leave_type: "Annual", start_date: "", end_date: "", reason: "", status: "Pending",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/employees/")
      .then((r) => setEmployees(r.data))
      .catch(console.error);
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      await axios.post("http://127.0.0.1:8000/api/leave/add/", form);
      navigate("/leave");
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Failed to submit");
    } finally { setLoading(false); }
  };

  const days = form.start_date && form.end_date
    ? Math.ceil((new Date(form.end_date) - new Date(form.start_date)) / 86400000) + 1
    : 0;

  return (
    <Layout title="Apply for Leave" subtitle="Submit a new leave request">
      <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
        <div className="card-header"><span className="card-title">Leave Request</span></div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={onSubmit}>
            <div className="form-grid-2">
              <div className="form-group span-2">
                <label className="form-label">Employee</label>
                <select className="form-control form-select" name="employee" value={form.employee} onChange={onChange} required>
                  <option value="">Select employee</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.first_name} {e.last_name} ({e.employee_code})</option>
                  ))}
                </select>
              </div>
              <div className="form-group span-2">
                <label className="form-label">Leave Type</label>
                <select className="form-control form-select" name="leave_type" value={form.leave_type} onChange={onChange} required>
                  <option value="Annual">Annual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Emergency">Emergency Leave</option>
                  <option value="Unpaid">Unpaid Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input className="form-control" type="date" name="start_date" value={form.start_date} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">End Date</label>
                <input className="form-control" type="date" name="end_date" value={form.end_date} onChange={onChange} required />
              </div>
              {days > 0 && (
                <div className="form-group span-2">
                  <div className="alert alert-success" style={{ margin: 0 }}>
                    Duration: <strong>{days} day{days !== 1 ? 's' : ''}</strong>
                  </div>
                </div>
              )}
              <div className="form-group span-2">
                <label className="form-label">Reason</label>
                <textarea
                  className="form-control"
                  name="reason"
                  value={form.reason}
                  onChange={onChange}
                  required
                  rows={3}
                  placeholder="Please provide the reason for leave..."
                />
              </div>
              <div className="form-group">
                <label className="form-label">Initial Status</label>
                <select className="form-control form-select" name="status" value={form.status} onChange={onChange}>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Submitting..." : "Submit Request"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate("/leave")}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default AddLeave;
