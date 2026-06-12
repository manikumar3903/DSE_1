import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

function AddAttendance() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employee: "", name: "",
    attendance_date: new Date().toISOString().split("T")[0],
    status: "Present", check_in: "", check_out: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/employees/")
      .then((r) => setEmployees(r.data))
      .catch(console.error);
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    if (name === "employee") {
      const emp = employees.find((emp) => String(emp.id) === value);
      setForm({ ...form, employee: value, name: emp ? `${emp.first_name} ${emp.last_name}` : "" });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      await axios.post("http://127.0.0.1:8000/api/attendance/add/", form);
      navigate("/attendance");
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Failed to save");
    } finally { setLoading(false); }
  };

  return (
    <Layout title="Add Attendance" subtitle="Record employee attendance">
      <div className="card" style={{ maxWidth: 600, margin: "0 auto" }}>
        <div className="card-header"><span className="card-title">Attendance Record</span></div>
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
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-control" type="date" name="attendance_date" value={form.attendance_date} onChange={onChange} required />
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
                <input className="form-control" type="time" name="check_in" value={form.check_in} onChange={onChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Check Out Time</label>
                <input className="form-control" type="time" name="check_out" value={form.check_out} onChange={onChange} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Saving..." : "Save Record"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate("/attendance")}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default AddAttendance;
