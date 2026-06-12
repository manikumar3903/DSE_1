import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const DEPTS = ["Engineering","HR","Finance","Marketing","Operations","Sales","IT","Design","Legal"];

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username:"", employee_code:"", first_name:"", last_name:"",
    email:"", department:"", designation:"", salary:"", mobile:"", status:"",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/employees/${id}/`)
      .then((r) => { setForm(r.data); setLoading(false); })
      .catch(() => { setError("Failed to load employee"); setLoading(false); });
  }, [id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      await axios.put(`http://127.0.0.1:8000/api/employees/edit/${id}/`, form);
      navigate("/employees");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update employee");
    } finally { setSaving(false); }
  };

  if (loading) {
    return <Layout title="Edit Employee"><div className="loading-wrap"><div className="spinner" /></div></Layout>;
  }

  return (
    <Layout title="Edit Employee" subtitle={`Editing ${form.first_name} ${form.last_name}`}>
      <div className="card" style={{ maxWidth: 800, margin: "0 auto" }}>
        <div className="card-header"><span className="card-title">Employee Information</span></div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={onSubmit}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className="form-control" name="first_name" value={form.first_name || ''} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className="form-control" name="last_name" value={form.last_name || ''} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Employee Code</label>
                <input className="form-control" name="employee_code" value={form.employee_code || ''} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-control" type="email" name="email" value={form.email || ''} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input className="form-control" name="mobile" value={form.mobile || ''} onChange={onChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Salary</label>
                <input className="form-control" type="number" name="salary" value={form.salary || ''} onChange={onChange} required step="0.01" />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select className="form-control form-select" name="department" value={form.department || ''} onChange={onChange} required>
                  <option value="">Select department</option>
                  {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Designation</label>
                <input className="form-control" name="designation" value={form.designation || ''} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control form-select" name="status" value={form.status || ''} onChange={onChange} required>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input className="form-control" name="username" value={form.username || ''} disabled />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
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

export default EditEmployee;
