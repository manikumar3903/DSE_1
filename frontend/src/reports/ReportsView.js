import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from "recharts";
import Layout from "../components/Layout";

const C = { Present: "#16A34A", Absent: "#DC2626", Leave: "#D97706" };

const fmt = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const fmtMonth = (m) => {
  const [y, mo] = m.split("-");
  return new Date(y, mo - 1).toLocaleDateString("en-US", { month: "short", year: "2-digit" });
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "white", border: "1px solid var(--border)",
      borderRadius: 8, padding: "10px 14px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: 13,
    }}>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, display: "flex", gap: 8, justifyContent: "space-between" }}>
          <span>{p.name}</span>
          <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
};

const PieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

function ReportsView() {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [range, setRange]           = useState(30);

  useEffect(() => {
    Promise.all([
      axios.get("http://127.0.0.1:8000/api/attendance/"),
      axios.get("http://127.0.0.1:8000/api/employees/"),
    ])
      .then(([attRes, empRes]) => {
        setAttendance(attRes.data);
        setEmployees(empRes.data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  // Attendance filtered by selected range
  const rangeFiltered = useMemo(() => {
    const cutoff = new Date(Date.now() - range * 86400000);
    return attendance.filter((a) => new Date(a.attendance_date) >= cutoff);
  }, [attendance, range]);

  // Summary counts
  const summary = useMemo(() => {
    const total   = rangeFiltered.length;
    const present = rangeFiltered.filter((a) => a.status === "Present").length;
    const absent  = rangeFiltered.filter((a) => a.status === "Absent").length;
    const leave   = rangeFiltered.filter((a) => a.status === "Leave").length;
    const rate    = total ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, leave, rate };
  }, [rangeFiltered]);

  // Daily bar chart data
  const dailyData = useMemo(() => {
    const byDate = {};
    rangeFiltered.forEach((a) => {
      if (!byDate[a.attendance_date]) byDate[a.attendance_date] = { date: a.attendance_date, Present: 0, Absent: 0, Leave: 0 };
      byDate[a.attendance_date][a.status]++;
    });
    return Object.values(byDate)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({ ...d, label: fmt(d.date) }));
  }, [rangeFiltered]);

  // Pie chart: overall status distribution
  const pieData = useMemo(() => [
    { name: "Present", value: summary.present, color: C.Present },
    { name: "Absent",  value: summary.absent,  color: C.Absent },
    { name: "Leave",   value: summary.leave,   color: C.Leave },
  ].filter((d) => d.value > 0), [summary]);

  // Monthly trend line chart
  const monthlyData = useMemo(() => {
    const byMonth = {};
    attendance.forEach((a) => {
      const m = a.attendance_date.slice(0, 7);
      if (!byMonth[m]) byMonth[m] = { month: m, Present: 0, Absent: 0, Leave: 0, total: 0 };
      byMonth[m][a.status]++;
      byMonth[m].total++;
    });
    return Object.values(byMonth)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((m) => ({
        label: fmtMonth(m.month),
        "Present %": m.total ? Math.round((m.Present / m.total) * 100) : 0,
        "Absent %":  m.total ? Math.round((m.Absent  / m.total) * 100) : 0,
        "Leave %":   m.total ? Math.round((m.Leave   / m.total) * 100) : 0,
      }));
  }, [attendance]);

  // Department-wise attendance
  const deptData = useMemo(() => {
    const empMap = {};
    employees.forEach((e) => { empMap[e.id] = e.department || "Other"; });
    const byDept = {};
    rangeFiltered.forEach((a) => {
      const dept = empMap[a.employee] || "Unknown";
      if (!byDept[dept]) byDept[dept] = { dept, Present: 0, Absent: 0, Leave: 0 };
      byDept[dept][a.status]++;
    });
    return Object.values(byDept).sort((a, b) => (b.Present + b.Absent + b.Leave) - (a.Present + a.Absent + a.Leave));
  }, [rangeFiltered, employees]);

  // Top absentees
  const absentees = useMemo(() => {
    const byEmp = {};
    rangeFiltered.forEach((a) => {
      const key = a.name || `Employee #${a.employee}`;
      if (!byEmp[key]) byEmp[key] = { name: key, Absent: 0, Present: 0, Leave: 0, total: 0 };
      byEmp[key][a.status]++;
      byEmp[key].total++;
    });
    return Object.values(byEmp)
      .filter((e) => e.Absent > 0)
      .sort((a, b) => b.Absent - a.Absent)
      .slice(0, 8);
  }, [rangeFiltered]);

  const STATS = [
    { label: "Total Records",   value: summary.total,   cls: "stat-blue",   icon: "📋" },
    { label: "Present Rate",    value: `${summary.rate}%`, cls: "stat-green", icon: "✅" },
    { label: "Absent",          value: summary.absent,  cls: "stat-red",    icon: "❌" },
    { label: "On Leave",        value: summary.leave,   cls: "stat-orange", icon: "🗓" },
  ];

  if (loading) {
    return (
      <Layout title="Attendance Reports" subtitle="Visual analytics">
        <div className="loading-wrap"><div className="spinner" /><span className="loading-text">Loading data…</span></div>
      </Layout>
    );
  }

  return (
    <Layout title="Attendance Reports" subtitle="Visual analytics for attendance data">
      {/* Range filter */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500 }}>Show last</span>
          {[7, 14, 30, 90].map((r) => (
            <button
              key={r}
              className={`btn btn-sm ${range === r ? "btn-primary" : "btn-outline"}`}
              onClick={() => setRange(r)}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      <div className="stats-grid">
        {STATS.map(({ label, value, cls, icon }) => (
          <div key={label} className={`stat-card ${cls}`}>
            <div className="stat-info"><h3>{value}</h3><p>{label}</p></div>
            <div className="stat-icon">{icon}</div>
          </div>
        ))}
      </div>

      {attendance.length === 0 ? (
        <div className="card">
          <div className="empty-state" style={{ padding: 60 }}>
            <div className="empty-state-icon">📊</div>
            <div className="empty-state-text">No attendance data available yet. Add some attendance records to see reports.</div>
          </div>
        </div>
      ) : (
        <>
          {/* Row 1: Daily bars + Pie */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, marginBottom: 20 }}>
            <div className="card">
              <div className="card-header">
                <span className="card-title">Daily Attendance — Last {range} Days</span>
              </div>
              <div className="card-body" style={{ paddingTop: 10 }}>
                {dailyData.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-text">No data in this range</div></div>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={dailyData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }} barSize={14}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                      <Bar dataKey="Present" stackId="a" fill={C.Present} radius={[0, 0, 0, 0]} />
                      <Bar dataKey="Absent"  stackId="a" fill={C.Absent}  radius={[0, 0, 0, 0]} />
                      <Bar dataKey="Leave"   stackId="a" fill={C.Leave}   radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header"><span className="card-title">Status Distribution</span></div>
              <div className="card-body" style={{ paddingTop: 10 }}>
                {pieData.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-text">No data</div></div>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%" cy="50%"
                          innerRadius={55} outerRadius={90}
                          dataKey="value"
                          labelLine={false}
                          label={PieLabel}
                        >
                          {pieData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 8, fontSize: 13 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                      {pieData.map((d) => (
                        <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                          <div style={{ width: 10, height: 10, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
                          <span style={{ flex: 1, color: "var(--text-2)", fontWeight: 500 }}>{d.name}</span>
                          <strong>{d.value}</strong>
                          <span style={{ color: "var(--text-muted)" }}>
                            {summary.total ? `${Math.round((d.value / summary.total) * 100)}%` : "0%"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Monthly trend */}
          {monthlyData.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header"><span className="card-title">Monthly Attendance Trend (%)</span></div>
              <div className="card-body" style={{ paddingTop: 10 }}>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={monthlyData} margin={{ top: 0, right: 20, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false}
                      tickFormatter={(v) => `${v}%`} />
                    <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 8, fontSize: 13 }} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                    <Line type="monotone" dataKey="Present %" stroke={C.Present} strokeWidth={2.5} dot={{ r: 4, fill: C.Present }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="Absent %"  stroke={C.Absent}  strokeWidth={2.5} dot={{ r: 4, fill: C.Absent  }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="Leave %"   stroke={C.Leave}   strokeWidth={2.5} dot={{ r: 4, fill: C.Leave   }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Row 3: Dept bar + Absentees table */}
          <div style={{ display: "grid", gridTemplateColumns: deptData.length > 0 ? "1fr 1fr" : "1fr", gap: 20 }}>
            {deptData.length > 0 && (
              <div className="card">
                <div className="card-header"><span className="card-title">Attendance by Department</span></div>
                <div className="card-body" style={{ paddingTop: 10 }}>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={deptData} layout="vertical" margin={{ top: 0, right: 20, left: 60, bottom: 0 }} barSize={12}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <YAxis type="category" dataKey="dept" tick={{ fontSize: 12, fill: "var(--text-2)" }} axisLine={false} tickLine={false} width={58} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                      <Bar dataKey="Present" stackId="a" fill={C.Present} />
                      <Bar dataKey="Absent"  stackId="a" fill={C.Absent} />
                      <Bar dataKey="Leave"   stackId="a" fill={C.Leave}   radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="card">
              <div className="card-header"><span className="card-title">Top Absentees</span></div>
              {absentees.length === 0 ? (
                <div className="empty-state" style={{ padding: 40 }}>
                  <div className="empty-state-icon">🎉</div>
                  <div className="empty-state-text">No absences in this period!</div>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th style={{ textAlign: "center" }}>Absent</th>
                        <th style={{ textAlign: "center" }}>Present</th>
                        <th style={{ textAlign: "center" }}>Leave</th>
                        <th>Attendance Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {absentees.map((e) => {
                        const rate = e.total ? Math.round(((e.total - e.Absent) / e.total) * 100) : 0;
                        return (
                          <tr key={e.name}>
                            <td style={{ fontWeight: 500 }}>{e.name}</td>
                            <td style={{ textAlign: "center" }}>
                              <span className="badge badge-danger">{e.Absent}</span>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <span className="badge badge-success">{e.Present}</span>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <span className="badge badge-warning">{e.Leave}</span>
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{ flex: 1, height: 6, background: "#F1F5F9", borderRadius: 3 }}>
                                  <div style={{
                                    height: "100%", borderRadius: 3,
                                    width: `${rate}%`,
                                    background: rate >= 80 ? C.Present : rate >= 60 ? C.Leave : C.Absent,
                                  }} />
                                </div>
                                <span style={{ fontSize: 12, fontWeight: 600, width: 34, textAlign: "right" }}>{rate}%</span>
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
          </div>
        </>
      )}
    </Layout>
  );
}

export default ReportsView;
