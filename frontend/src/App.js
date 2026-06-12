import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./styles/global.css";

import Login           from "./auth/Login";
import Dashboard       from "./dashboard/Dashboard";
import EmployeeList    from "./employee/EmployeeList";
import AddEmployee     from "./employee/AddEmployee";
import EditEmployee    from "./employee/EditEmployee";
import AttendanceList  from "./attendance/AttendanceList";
import AddAttendance   from "./attendance/AddAttendance";
import EditAttendance  from "./attendance/EditAttendance";
import LeaveList       from "./leave/LeaveList";
import AddLeave        from "./leave/AddLeave";
import EditLeave       from "./leave/EditLeave";
import PayrollView     from "./payroll/PayrollView";
import DepartmentView  from "./department/DepartmentView";
import ReportsView     from "./reports/ReportsView";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"                      element={<Login />} />
        <Route path="/dashboard"             element={<Dashboard />} />
        <Route path="/employees"             element={<EmployeeList />} />
        <Route path="/add"                   element={<AddEmployee />} />
        <Route path="/employees/edit/:id"    element={<EditEmployee />} />
        <Route path="/attendance"            element={<AttendanceList />} />
        <Route path="/attendance/add"        element={<AddAttendance />} />
        <Route path="/attendance/edit/:id"   element={<EditAttendance />} />
        <Route path="/leave"                 element={<LeaveList />} />
        <Route path="/leave/add"             element={<AddLeave />} />
        <Route path="/leave/edit/:id"        element={<EditLeave />} />
        <Route path="/payroll"               element={<PayrollView />} />
        <Route path="/departments"           element={<DepartmentView />} />
        <Route path="/reports"               element={<ReportsView />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
