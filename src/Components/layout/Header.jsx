
import { Search, Sun, Moon, Database, Users } from 'lucide-react';
import LidaLogoIcon from '../common/LidaLogoIcon.jsx';
import './Header.css';

export default function Header({
  theme,
  currentUser,
  searchQuery,
  onSearchChange,
  onToggleTheme,
  supabaseConnected,
  onOpenSupabaseModal,
  incomingRequestsCount,
  onNavigate
}) {
  const { isDark } = theme;

  return (
    <header className={`app-header ${isDark ? 'dark-mode' : 'light-mode'}`}>
      <div className="header-container">

        {/* LOGO */}
        <button
          onClick={() => onNavigate('home')}
          className="header-logo"
        >
          <LidaLogoIcon className="header-logo-icon" />

          <div className="header-logo-text">
            <span className="header-brand-name">LIDA</span>
            <span className="header-tagline">
              Your people. Your language.
            </span>
          </div>
        </button>

        {/* SEARCH */}
        <div className="header-search">
          <Search className="header-search-icon" />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search real people, friends, and posts"
            className="header-search-input"
          />
        </div>

        {/* HEADER ACTIONS */}
        <div className="header-actions">

          {/* THEME TOGGLE */}
          <button
            onClick={onToggleTheme}
            className="header-theme-btn"
            title="Toggle theme"
          >
            {isDark ? (
              <Sun className="theme-sun-icon" />
            ) : (
              <Moon className="theme-moon-icon" />
            )}

            <span className="header-button-label">
              {isDark ? 'Light mode' : 'Dark mode'}
            </span>
          </button>

          {/* SUPABASE */}
         {/* <button
            onClick={onOpenSupabaseModal}
            className={`header-supabase-btn ${
              supabaseConnected ? 'supabase-connected' : 'supabase-disconnected'
            }`}
          >
            <Database size={15} />

            <span className="header-button-label">
              {supabaseConnected ? 'Supabase Live' : 'Set Key'}
            </span>
          </button>*/}

          {/* FRIEND REQUESTS */}
          <button
            onClick={() => onNavigate('friends')}
            className="header-friends-btn"
            title="Friend Requests & People"
          >
            <Users size={21} />

            {incomingRequestsCount > 0 && (
              <span className="header-request-count">
                {incomingRequestsCount}
              </span>
            )}
          </button>

          {/* USER PROFILE */}
          <button
            onClick={() => onNavigate('profile')}
            className="header-profile-btn"
          >
            <img
              src={currentUser.avatar_url}
              alt={currentUser.full_name}
              className="header-user-avatar"
            />

            <div className="header-user-info">
              <span className="header-user-name">
                {currentUser.full_name}
              </span>

              <span className="header-user-username">
                @{currentUser.username}
              </span>
            </div>
          </button>

        </div>
      </div>
    </header>
  );
}
