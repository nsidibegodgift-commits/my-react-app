
import { Download, Trash2 } from 'lucide-react';
import './SettingsView.css';

const TEXT_SIZES = [
  { id: 'normal', label: 'Standard' },
  { id: 'large', label: 'Large' },
  { id: 'xlarge', label: 'Extra Large' }
];

export default function SettingsView({
  theme,
  currentUser,
  fontSizeScale,
  onChangeFontSize,
  onToggleTwoFactor,
  onExportBackup,
  onDeleteAccount
}) {
  const isDark = theme?.isDark;

  return (
    <div
      className={`settings-view ${
        isDark ? 'dark-mode' : 'light-mode'
      }`}
    >
      {/* Page Header */}
      <div className="settings-header">
        <h1 className="settings-title">
          Privacy, Security & Accessibility
        </h1>

        <p className="settings-description">
          Manage your account security, reading preferences and personal data.
        </p>
      </div>

      <div className="settings-content">

        {/* Two-Factor Authentication */}
        <section className="settings-section">
          <div className="settings-section-info">
            <h2 className="settings-section-title">
              Two-Factor Authentication (2FA)
            </h2>

            <p className="settings-section-description">
              Require an extra verification code when signing in.
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleTwoFactor}
            className={`settings-2fa-btn ${
              currentUser.two_factor_enabled ? 'enabled' : ''
            }`}
          >
            {currentUser.two_factor_enabled
              ? 'Enabled'
              : 'Enable 2FA'}
          </button>
        </section>

        {/* Text Size */}
        <section className="settings-text-section">
          <div className="settings-section-info">
            <h2 className="settings-section-title">
              Readable Text Size
            </h2>

            <p className="settings-section-description">
              Choose a text size that makes reading more comfortable.
            </p>
          </div>

          <div className="settings-text-options">
            {TEXT_SIZES.map((size) => (
              <button
                key={size.id}
                type="button"
                onClick={() => onChangeFontSize(size.id)}
                className={`settings-text-btn ${
                  fontSizeScale === size.id ? 'active' : ''
                }`}
                aria-pressed={fontSizeScale === size.id}
              >
                {size.label}
              </button>
            ))}
          </div>
        </section>

        {/* Account Actions */}
        <section className="settings-actions-section">
          <div className="settings-section-info">
            <h2 className="settings-section-title">
              Your Account Data
            </h2>

            <p className="settings-section-description">
              Export a backup of your data or request account deletion.
            </p>
          </div>

          <div className="settings-action-buttons">
            <button
              type="button"
              onClick={onExportBackup}
              className="settings-export-btn"
            >
              <Download className="settings-action-icon" />
              <span>Download Data Backup</span>
            </button>

            <button
              type="button"
              onClick={onDeleteAccount}
              className="settings-delete-btn"
            >
              <Trash2 className="settings-action-icon" />
              <span>Delete My Account</span>
            </button>
          </div>
        </section>

      </div>
    </div>
  );
}
