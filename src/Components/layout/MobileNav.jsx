
import { MOBILE_NAV } from '../../config/navigation.js';
import './MobileNav.css';

export default function MobileNav({ theme, activeNav, onNavigate }) {
  const { isDark } = theme;

  return (
    <nav className={`mobile-nav ${isDark ? 'dark-mode' : 'light-mode'}`}>
      {MOBILE_NAV.map((tab) => {
        const IconComp = tab.icon;

        return (
          <button
            key={tab.id}
            onClick={() => onNavigate(tab.id)}
            className={`mobile-nav-item ${
              activeNav === tab.id ? 'active' : ''
            }`}
          >
            <IconComp className="mobile-nav-icon" />

            <span className="mobile-nav-label">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
