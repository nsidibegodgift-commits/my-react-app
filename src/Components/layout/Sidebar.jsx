
import { LogOut, ShieldCheck } from 'lucide-react';
import { SIDEBAR_NAV } from '../../config/navigation.js';
import './Sidebar.css';

export default function Sidebar({
  theme,
  activeNav,
  onNavigate,
  incomingRequestsCount,
  onLogout
}) {
  const { isDark } = theme;

  return (
    <aside className={`app-sidebar ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* NAVIGATION */}
      <nav className="sidebar-navigation">

        {SIDEBAR_NAV.map((item) => {
          const IconComp = item.icon;
          const active = activeNav === item.id;

          const badge = item.showRequestBadge
            ? incomingRequestsCount || null
            : null;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`sidebar-nav-item ${active ? 'active' : ''}`}
            >
              <span className="sidebar-nav-content">
                <IconComp className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </span>

              {badge ? (
                <span className="sidebar-request-badge">
                  {badge}
                </span>
              ) : null}
            </button>
          );
        })}

      </nav>

      {/* BOTTOM SECTION */}
      <div className="sidebar-bottom">

        {/* SECURITY INFORMATION */}
        <div className="sidebar-security-card">

          <div className="sidebar-security-heading">
            <ShieldCheck size={17} />
            <span>End-to-End Encrypted</span>
          </div>

          <p>
            Only real registered users appear on LIDA. Add friends
            to unlock private 1-on-1 chats & calls.
          </p>

        </div>

        {/* LOGOUT */}
        <button
          onClick={onLogout}
          className="sidebar-logout-btn"
        >
          <LogOut size={17} />
          <span>Log Out</span>
        </button>

      </div>

    </aside>
  );
}
