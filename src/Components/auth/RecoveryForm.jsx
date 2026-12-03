
import './RecoveryForm.css';

export function ForgotPasswordForm({ auth, theme }) {
  const isDark = theme?.isDark;

  const {
    recoveryIdentifier,
    setRecoveryIdentifier,
    handleSendRecoveryCode,
    authLoading,
    switchAuthView
  } = auth;

  return (
    <form
      onSubmit={handleSendRecoveryCode}
      className={`recovery-form ${isDark ? 'dark-mode' : 'light-mode'}`}
    >
      <div className="recovery-form-field">
        <label className="recovery-form-label">
          Email address or mobile number
        </label>

        <input
          type="text"
          required
          placeholder="Enter your email or mobile number"
          value={recoveryIdentifier}
          onChange={(e) => setRecoveryIdentifier(e.target.value)}
          className="recovery-form-input"
        />
      </div>

      <div className="recovery-form-actions">
        <button
          type="button"
          onClick={() => switchAuthView('login')}
          className="recovery-cancel-btn"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={authLoading}
          className="recovery-primary-btn"
        >
          {authLoading ? 'Sending...' : 'Send Verification Code'}
        </button>
      </div>
    </form>
  );
}

export function VerifyCodeForm({ auth, theme }) {
  const isDark = theme?.isDark;

  const {
    recoveryCode,
    setRecoveryCode,
    handleVerifyRecoveryCode
  } = auth;

  return (
    <form
      onSubmit={handleVerifyRecoveryCode}
      className={`recovery-form ${isDark ? 'dark-mode' : 'light-mode'}`}
    >
      <div className="recovery-form-field">
        <label className="recovery-form-label">
          Verification code
        </label>

        <input
          type="text"
          required
          placeholder="Enter 6-digit verification code"
          value={recoveryCode}
          onChange={(e) => setRecoveryCode(e.target.value)}
          className="recovery-form-input recovery-code-input"
        />
      </div>

      <button type="submit" className="recovery-primary-btn recovery-full-btn">
        Continue
      </button>
    </form>
  );
}

export function NewPasswordForm({ auth, theme }) {
  const isDark = theme?.isDark;

  const {
    newPasswordInput,
    setNewPasswordInput,
    handleSaveNewPassword
  } = auth;

  return (
    <form
      onSubmit={handleSaveNewPassword}
      className={`recovery-form ${isDark ? 'dark-mode' : 'light-mode'}`}
    >
      <div className="recovery-form-field">
        <label className="recovery-form-label">
          New password
        </label>

        <input
          type="password"
          required
          placeholder="Enter your new password"
          value={newPasswordInput}
          onChange={(e) => setNewPasswordInput(e.target.value)}
          className="recovery-form-input"
        />
      </div>

      <button type="submit" className="recovery-primary-btn recovery-full-btn">
        Save New Password & Log In
      </button>
    </form>
  );
}
