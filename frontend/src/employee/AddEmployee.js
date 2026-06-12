import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const DEPTS = ["Engineering","HR","Finance","Marketing","Operations","Sales","IT","Design","Legal"];

function AddEmployee() {
  const [form, setForm] = useState({
    username:"", password:"", employee_code:"", first_name:"", last_name:"",
    email:"", department:"", designation:"", salary:"", mobile:"", status:"Active",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");
  const navigate = useNavigate();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      await axios.post("http://127.0.0.1:8000/api/employees/add/", form);
      navigate("/employees");
    } catch (err) {
      setError(err.response?.data?.message || JSON.stringify(err.response?.data) || "Failed to add employee");
    } finally { setLoading(false); }
  };

  return (
    <Layout title="Add Employee" subtitle="Create a new employee record">
      <div className="card" style={{ maxWidth: 800, margin: "0 auto" }}>
        <div className="card-header"><span className="card-title">Employee Information</span></div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={onSubmit}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className="form-control" name="first_name" value={form.first_name} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className="form-control" name="last_name" value={form.last_name} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Employee Code</label>
                <input className="form-control" name="employee_code" value={form.employee_code} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-control" type="email" name="email" value={form.email} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input className="form-control" name="mobile" value={form.mobile} onChange={onChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Salary</label>
                <input className="form-control" type="number" name="salary" value={form.salary} onChange={onChange} required step="0.01" />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select className="form-control form-select" name="department" value={form.department} onChange={onChange} required>
                  <option value="">Select department</option>
                  {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Designation</label>
                <input className="form-control" name="designation" value={form.designation} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control form-select" name="status" value={form.status} onChange={onChange} required>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input className="form-control" name="username" value={form.username} onChange={onChange} required />
              </div>
              <div className="form-group span-2">
                <label className="form-label">Password</label>
                <input className="form-control" type="password" name="password" value={form.password} onChange={onChange} required />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Saving..." : "Add Employee"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate("/employees")}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default AddEmployee;
