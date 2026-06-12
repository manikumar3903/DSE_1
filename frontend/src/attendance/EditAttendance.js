import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

function EditAttendance() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employee: "", name: "", attendance_date: "", status: "Present", check_in: "", check_out: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => {
    Promise.all([
      axios.get(`http://127.0.0.1:8000/api/attendance/${id}/`),
      axios.get("http://127.0.0.1:8000/api/employees/"),
    ])
      .then(([attRes, empRes]) => {
        setForm(attRes.data);
        setEmployees(empRes.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      await axios.put(`http://127.0.0.1:8000/api/attendance/${id}/`, form);
      navigate("/attendance");
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Failed to update");
    } finally { setSaving(false); }
  };

  if (loading) {
    return <Layout title="Edit Attendance"><div className="loading-wrap"><div className="spinner" /></div></Layout>;
  }

  return (
    <Layout title="Edit Attendance" subtitle="Update attendance record">
      <div className="card" style={{ maxWidth: 600, margin: "0 auto" }}>
        <div className="card-header"><span className="card-title">Attendance Record</span></div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={onSubmit}>
            <div className="form-grid-2">
              <div className="form-group span-2">
                <label className="form-label">Employee</label>
                <select className="form-control form-select" name="employee" value={String(form.employee || '')} onChange={onChange} required>
                  <option value="">Select employee</option>
                  {employees.map((e) => (
                    <option key={e.id} value={String(e.id)}>{e.first_name} {e.last_name} ({e.employee_code})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-control" type="date" name="attendance_date" value={form.attendance_date || ''} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control form-select" name="status" value={form.status} onChange={onChange} required>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Check In Time</label>
                <input className="form-control" type="time" name="check_in" value={form.check_in || ''} onChange={onChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Check Out Time</label>
                <input className="form-control" type="time" name="check_out" value={form.check_out || ''} onChange={onChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Display Name</label>
                <input className="form-control" name="name" value={form.name || ''} onChange={onChange} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate("/attendance")}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default EditAttendance;
