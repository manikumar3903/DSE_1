import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/global.css';

const NAV = [
  { label: 'Dashboard',   path: '/dashboard',   icon: '⊟' },
  { label: 'Employees',   path: '/employees',   icon: '👥' },
  { label: 'Attendance',  path: '/attendance',  icon: '📋' },
  { label: 'Leave',       path: '/leave',       icon: '🗓' },
  { label: 'Payroll',     path: '/payroll',     icon: '💳' },
  { label: 'Departments', path: '/departments', icon: '🏢' },
  { label: 'Reports',     path: '/reports',     icon: '📊' },
];

function Layout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const username = localStorage.getItem('username') || 'Admin';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const isActive = (path) => {
    if (path === '/employees') return location.pathname.startsWith('/employees') || location.pathname === '/add';
    if (path === '/attendance') return location.pathname.startsWith('/attendance');
    if (path === '/leave') return location.pathname.startsWith('/leave');
    return location.pathname === path;
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">DS</div>
            <span className="logo-text">DataStrive HR</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV.map((item) => (
            <button
              key={item.path}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{username[0].toUpperCase()}</div>
            <div>
              <div className="user-name">{username}</div>
              <div className="user-role">HR Admin</div>
            </div>
          </div>
          <button className="sidebar-logout" onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>

      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">{title}</h1>
            {subtitle && <p className="page-subtitle">{subtitle}</p>}
          </div>
        </div>
        <div className="page-body">{children}</div>
      </main>
    </div>
  );
}

export default Layout;
