
import './LoginForm.css';

export default function LoginForm({ auth, theme, onSocial }) {

  const { isDark } = theme;

  const {
    loginForm,
    setLoginForm,
    handleLoginSubmit,
    authLoading,
    switchAuthView
  } = auth;

  const update = (key) => (e) => {
    setLoginForm({
      ...loginForm,
      [key]: e.target.value
    });
  };

  return (

    <form
      onSubmit={handleLoginSubmit}
      className={`login-form ${isDark ? 'dark-mode' : 'light-mode'}`}
    >

      {/* FULL NAME */}
{/* 
      <div className="login-field">

        <label>Full Name</label>

        <input
          type="text"
          required
          placeholder="Enter your name"
          value={loginForm.name}
          onChange={update('name')}
        />

      </div> */}


      {/* EMAIL OR PHONE */}

      <div className="login-field">

        <label>Email address or Phone number</label>

        <input
          type="text"
          required
          placeholder="Email address or phone number"
          value={loginForm.email}
          onChange={update('email')}
        />

      </div>


      {/* PASSWORD */}

      <div className="login-field">

        <div className="login-password-heading">

          <label>Password</label>

          <button
            type="button"
            onClick={() => switchAuthView('forgot')}
            className="login-forgot-btn"
          >
            Forgotten password?
          </button>

        </div>

        <input
          type="password"
          required
          placeholder="Password"
          value={loginForm.password}
          onChange={update('password')}
        />

      </div>


      {/* LOGIN BUTTON */}

      <button
        type="submit"
        disabled={authLoading}
        className="login-submit-btn"
      >
        {authLoading ? 'Logging in...' : 'Log In'}
      </button>


      {/* SOCIAL LOGIN */}

      <div className="login-social-buttons">

        <button
          type="button"
          onClick={() => onSocial('google')}
          className="login-social-btn"
        >
          <span className="google-icon">G</span>
          Continue with Google
        </button>


        <button
          type="button"
          onClick={() => onSocial('apple')}
          className="login-social-btn"
        >
          <span className="apple-icon">●</span>
          Continue with Apple
        </button>

      </div>


      {/* CREATE ACCOUNT */}

      <div className="login-create-account">

        <button
          type="button"
          onClick={() => switchAuthView('signup')}
        >
          Create new account
        </button>

      </div>

    </form>

  );
}
