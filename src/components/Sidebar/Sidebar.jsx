// components/Sidebar/Sidebar.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: '📊', end: true },
  { to: '/shop', label: 'Shop', icon: '🛒' },
  { to: '/transport', label: 'Transportation', icon: '🚗' },
  { to: '/printing', label: 'Printing', icon: '🖨️' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('bm_token');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">Business Manager</div>

      <nav className="sidebar__nav">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `sidebar__link ${isActive ? 'is-active' : ''}`}
          >
            <span>{link.icon}</span> {link.label}
          </NavLink>
        ))}
      </nav>

      <button className="sidebar__logout" onClick={handleLogout}>
        Log Out
      </button>
    </aside>
  );
}
