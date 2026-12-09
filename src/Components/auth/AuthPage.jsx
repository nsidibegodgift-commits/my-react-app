
import { Sun, Moon } from 'lucide-react';

import './AuthPage.css';

import LidaLogoIcon from '../common/LidaLogoIcon.jsx';
import LoginForm from './LoginForm.jsx';
import SignupForm from './SignUpForm.jsx';

import {
  ForgotPasswordForm,
  VerifyCodeForm,
  NewPasswordForm
} from './RecoveryForm.jsx';

const TITLES = {
  login: 'Log in to LIDA',
  signup: 'Create a new LIDA account',
  forgot: 'Find Your Account',
  verify_code: 'Enter Security Code',
  new_password: 'Choose a New Password'
};

const SUBTITLES = {
  login: 'Enter your email/phone and password to continue.',
  signup: 'Join LIDA and connect across languages and communities.',
  forgot: 'Enter your email address or phone number.',
  verify_code: 'Please check your messages/email for your verification code.',
  new_password: 'Create a strong new password for your LIDA account.'
};

export default function AuthPage({
  auth,
  theme,
  supabase,
  onToggleTheme,
  onOpenSupabaseModal,
  triggerToast
}) {
  const { isDark, subText } = theme;

  const {
    authView,
    authError,
    authSuccessMsg,
    authLoading,
    handleResendConfirmation
  } = auth;

  const showResendConfirmation =
    authView === 'login' &&
    authSuccessMsg?.toLowerCase().includes('confirm your account');

  // GOOGLE AND APPLE AUTHENTICATION

  const handleSocial = async (provider, mode) => {
    const label = provider === 'google' ? 'Google' : 'Apple';

    if (!supabase) {
      triggerToast(
        mode === 'login'
          ? `Connect Supabase to log in with ${label}.`
          : `Connect Supabase to sign up with ${label}.`,
        'error'
      );

      return;
    }

    try {
      // Automatically return users to the website they started from.
      const redirectUrl = window.location.origin;

      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl
        }
      });

      if (error) {
        console.error(`${label} authentication error:`, error);

        triggerToast(
          `${label} sign-in failed: ${error.message}`,
          'error'
        );
      }

    } catch (error) {
      console.error(`${label} authentication error:`, error);

      triggerToast(
        `Unable to connect to ${label}. Please try again.`,
        'error'
      );
    }
  };

  return (
    <div className={`auth-page ${isDark ? 'dark-mode' : 'light-mode'}`}>

      <div className="auth-layout">

        {/* LEFT BRANDING SIDE */}

        <div className="auth-branding">

          <div className="auth-logo">

            <LidaLogoIcon className="auth-logo-icon" />

            <span className="auth-logo-text">
              LIDA
            </span>

          </div>

          <h1 className="auth-branding-title">
            Your people. Your language.
          </h1>

          <p className={`auth-branding-description ${subText}`}>
            Connect with friends across Nigeria and Africa.
            Chat 1-on-1, make voice and video calls, send
            voice notes, and share photos and videos in
            your preferred language.
          </p>

          {/* THEME BUTTON */}

          <div className="auth-actions">

            <button
              type="button"
              onClick={onToggleTheme}
              className="auth-action-btn"
            >
              {isDark
                ? <Sun className="auth-action-icon" />
                : <Moon className="auth-action-icon" />
              }

              <span>
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </span>

            </button>

          </div>

        </div>

        {/* RIGHT AUTH CARD */}

        <div className="auth-card-wrapper">

          <div className="auth-card">

            <div className="auth-card-heading">

              <h2>
                {TITLES[authView] || 'Welcome to LIDA'}
              </h2>

              <p>
                {SUBTITLES[authView] || ''}
              </p>

            </div>

            {/* ERROR MESSAGE */}

            {authError && (
              <div className="auth-error">
                {authError}
              </div>
            )}

            {/* SUCCESS MESSAGE */}

            {authSuccessMsg && (
              <div className="auth-success">
                {authSuccessMsg}
              </div>
            )}

            {/* RESEND EMAIL CONFIRMATION */}

            {showResendConfirmation && (
              <div className="resend-confirmation-wrapper">

                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={authLoading}
                  className="resend-confirmation-btn"
                >
                  {authLoading
                    ? 'Sending confirmation email...'
                    : 'Resend confirmation email'
                  }
                </button>

              </div>
            )}

            {/* LOGIN FORM */}

            {authView === 'login' && (
              <LoginForm
                auth={auth}
                theme={theme}
                onSocial={(provider) => handleSocial(provider, 'login')}
              />
            )}

            {/* SIGNUP FORM */}

            {authView === 'signup' && (
              <SignupForm
                auth={auth}
                theme={theme}
                onSocial={(provider) => handleSocial(provider, 'signup')}
              />
            )}

            {/* PASSWORD RECOVERY */}

            {authView === 'forgot' && (
              <ForgotPasswordForm
                auth={auth}
                theme={theme}
              />
            )}

            {authView === 'verify_code' && (
              <VerifyCodeForm
                auth={auth}
                theme={theme}
              />
            )}

            {authView === 'new_password' && (
              <NewPasswordForm
                auth={auth}
                theme={theme}
              />
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
