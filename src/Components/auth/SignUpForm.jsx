
import { SUPPORTED_LANGUAGES } from '../../config/constants.js';
import './SignupForm.css';

export default function SignupForm({ auth, theme, onSocial }) {
  const { isDark } = theme;

  const {
    signupForm,
    setSignupForm,
    handleSignupSubmit,
    authLoading,
    switchAuthView
  } = auth;

  const update = (key) => (e) => {
    setSignupForm({
      ...signupForm,
      [key]: e.target.value
    });
  };

  return (
    <form
      onSubmit={handleSignupSubmit}
      className={`signup-form ${isDark ? 'dark-mode' : 'light-mode'}`}
    >
      {/* Personal Information */}
      <section className="signup-section">
        {/* // signup: 'Create a new account', */}
        <h3 className='head'>
          Create a new account
        </h3>

        <h3 className="signup-section-title">
          Personal Information
        </h3>

        <div className="signup-grid signup-name-grid">
          <div className="signup-field">
            <label>First name</label>
            <input
              type="text"
              required
              autoComplete="given-name"
              placeholder="Your first name"
              value={signupForm.firstName}
              onChange={update('firstName')}
            />
          </div>

          <div className="signup-field">
            <label>Surname</label>
            <input
              type="text"
              required
              autoComplete="family-name"
              placeholder="Your surname"
              value={signupForm.surname}
              onChange={update('surname')}
            />
          </div>

          <div className="signup-field signup-full-width">
            <label>Middle name (Optional)</label>
            <input
              type="text"
              autoComplete="additional-name"
              placeholder="Your middle name"
              value={signupForm.middleName}
              onChange={update('middleName')}
            />
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="signup-section">
        <h3 className="signup-section-title">
          Contact Information
        </h3>

        <div className="signup-grid">
          <div className="signup-field">
            <label>Email address</label>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={signupForm.email}
              onChange={update('email')}
            />
          </div>

          <div className="signup-field">
            <label>Phone number</label>
            <input
              type="tel"
              autoComplete="tel"
              placeholder="+234 800 000 0000"
              value={signupForm.phone}
              onChange={update('phone')}
            />
          </div>

          <div className="signup-field signup-full-width">
            <label>City / State</label>
            <input
              type="text"
              placeholder="e.g. Uyo, Nigeria"
              value={signupForm.location}
              onChange={update('location')}
            />
          </div>
        </div>
      </section>

      {/* Account Security */}
      <section className="signup-section">
        <h3 className="signup-section-title">
          Account Security
        </h3>

        <div className="signup-field">
          <label>Create password</label>
          <input
            type="password"
            required
            autoComplete="new-password"
            placeholder="Create a secure password"
            value={signupForm.password}
            onChange={update('password')}
          />

          <small>
            Choose a password that is difficult for others to guess.
          </small>
        </div>
      </section>

      {/* Language Preferences */}
      <section className="signup-section">
        <h3 className="signup-section-title">
          Language Preferences
        </h3>

        <div className="signup-field">
          <label>Preferred language</label>

          <select
            value={signupForm.preferredLanguage}
            onChange={update('preferredLanguage')}
          >
            {SUPPORTED_LANGUAGES.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>

          <small>
            You can change your language preferences later.
          </small>
        </div>
      </section>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={authLoading}
        className="signup-submit-btn"
      >
        {authLoading
          ? 'Creating your account...'
          : 'Create Your LIDA Account →'}
      </button>

      {/* Social Signup */}
      <div className="signup-divider">
        <span></span>
        <p>OR CONTINUE WITH</p>
        <span></span>
      </div>

      <div className="signup-social-buttons">
        <button
          type="button"
          disabled={authLoading}
          onClick={() => onSocial('google')}
          className="signup-social-btn"
        >
          G &nbsp; Google
        </button>

        <button
          type="button"
          disabled={authLoading}
          onClick={() => onSocial('apple')}
          className="signup-social-btn"
        >
          ● &nbsp; Apple
        </button>
      </div>

      {/* Login Link */}
      <div className="signup-login-link">
        <p>Already part of LIDA?</p>

        <button
          type="button"
          onClick={() => switchAuthView('login')}
        >
          Log in to your account
        </button>
      </div>
    </form>
  );
}
