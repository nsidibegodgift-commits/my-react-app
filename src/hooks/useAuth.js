
import { useState, useEffect } from 'react';
import { STORAGE_KEYS, DEFAULT_LANGUAGE } from '../config/constants.js';
import {
  readJSON,
  writeJSON,
  updateLocalCollection
} from '../utils/storage.js';
import {
  buildAvatarUrl,
  buildUsername
} from '../utils/format.js';

export function useAuth({ supabase, triggerToast }) {
  const [currentUser, setCurrentUser] = useState(() =>
    supabase ? null : readJSON(STORAGE_KEYS.sessionUser, null)
  );

  const [authView, setAuthView] = useState('login');

  const [loginForm, setLoginForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [signupForm, setSignupForm] = useState({
    firstName: '',
    middleName: '',
    surname: '',
    email: '',
    phone: '',
    password: '',
    location: 'Lagos, Nigeria',
    preferredLanguage: DEFAULT_LANGUAGE
  });

  const [recoveryIdentifier, setRecoveryIdentifier] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');

  const [verificationPurpose, setVerificationPurpose] =
    useState('recovery');

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccessMsg, setAuthSuccessMsg] = useState('');

  // --------------------------------------------------
  // PROFILE HELPERS
  // --------------------------------------------------

  const createProfileData = (user, metadata = {}) => {
    // Google and Apple may provide names using different fields.
    const providerName =
      metadata.full_name ||
      metadata.name ||
      '';

    const nameParts = providerName.trim().split(/\s+/);

    const firstName =
      metadata.first_name ||
      metadata.given_name ||
      nameParts[0] ||
      user.email?.split('@')[0] ||
      'LIDA Member';

    const middleName = metadata.middle_name || '';

    const surname =
      metadata.surname ||
      metadata.last_name ||
      metadata.family_name ||
      nameParts.slice(1).join(' ') ||
      '';

    const fullName =
      metadata.full_name ||
      metadata.name ||
      [firstName, middleName, surname]
        .filter(Boolean)
        .join(' ');

    const email = user.email || '';
    const phone = user.phone || '';

    const username =
      metadata.username ||
      buildUsername(firstName, surname) ||
      `user${user.id.slice(0, 8)}`;

    return {
      id: user.id,
      first_name: firstName,
      middle_name: middleName,
      surname,
      full_name: fullName,
      username,
      email,
      phone,
      status_text:
        metadata.status_text || 'Available on LIDA',
      bio:
        metadata.bio ||
        'Connecting across languages and communities.',
      location: metadata.location || 'Nigeria',
      preferred_language:
        metadata.preferred_language || DEFAULT_LANGUAGE,
      avatar_url:
        metadata.avatar_url ||
        metadata.picture ||
        buildAvatarUrl(fullName),
      show_location: true,
      two_factor_enabled: false,
      blocked_users: []
    };
  };

  const getOrCreateProfile = async (user) => {
    if (!supabase || !user) {
      throw new Error('Authentication is not available.');
    }

    const { data: existingProfile, error: fetchError } =
      await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

    if (fetchError) {
      throw fetchError;
    }

    if (existingProfile) {
      return existingProfile;
    }

    const newProfile = createProfileData(
      user,
      user.user_metadata || {}
    );

    const { data: savedProfile, error: saveError } =
      await supabase
        .from('profiles')
        .upsert(newProfile)
        .select()
        .single();

    if (saveError) {
      throw saveError;
    }

    return savedProfile;
  };

  // --------------------------------------------------
  // SUPABASE SESSION
  // --------------------------------------------------

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    const loadUser = async (user) => {
      if (!user) {
        if (mounted) setCurrentUser(null);
        return;
      }

      try {
        const profile = await getOrCreateProfile(user);

        if (mounted) {
          setCurrentUser(profile);
        }
      } catch (error) {
        console.error('Profile loading error:', error);

        if (mounted) {
          setAuthError(
            error.message || 'Could not load your profile.'
          );
        }
      }
    };

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Session error:', error);
        return;
      }

      if (mounted) {
        await loadUser(data.session?.user || null);
      }
    };

    checkSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      Promise.resolve().then(() => {
        if (!mounted) return;

        if (event === 'SIGNED_OUT') {
          setCurrentUser(null);
          return;
        }

        if (event === 'PASSWORD_RECOVERY') {
          setAuthView('new_password');
        }

        if (session?.user) {
          loadUser(session.user);
        }
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // --------------------------------------------------
  // LOCAL SESSION STORAGE
  // --------------------------------------------------

  useEffect(() => {
    if (supabase) return;

    try {
      if (currentUser) {
        writeJSON(STORAGE_KEYS.sessionUser, currentUser);
      } else {
        localStorage.removeItem(STORAGE_KEYS.sessionUser);
      }
    } catch (error) {
      console.error('Local session storage error:', error);
    }
  }, [currentUser, supabase]);

  // --------------------------------------------------
  // AUTH VIEW
  // --------------------------------------------------

  const switchAuthView = (view) => {
    setAuthError('');
    setAuthSuccessMsg('');
    setAuthView(view);
  };


  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const logout = async () => {
    setAuthError('');

    if (supabase) {
      const { error } = await supabase.auth.signOut({
        scope: 'global'
      });

      if (error) {
        setAuthError(error.message);
        return;
      }
    }

    setCurrentUser(null);
    setAuthView('login');
  };


  // --------------------------------------------------
  // SIGN UP
  // --------------------------------------------------

  const handleSignupSubmit = async (e) => {
    e.preventDefault();

    setAuthError('');
    setAuthSuccessMsg('');
    setAuthLoading(true);

    try {
      const firstName = signupForm.firstName.trim();
      const middleName = signupForm.middleName.trim();
      const surname = signupForm.surname.trim();
      const email = signupForm.email.trim().toLowerCase();
      const phone = signupForm.phone.trim();
      const password = signupForm.password;

      const fullName = [
        firstName,
        middleName,
        surname
      ].filter(Boolean).join(' ');

      if (!firstName || !surname || (!email && !phone) || !password) {
        throw new Error(
          'Please enter your first name, surname, email or phone number, and password.'
        );
      }

      if (password.length < 6) {
        throw new Error(
          'Your password must contain at least 6 characters.'
        );
      }

      const username = buildUsername(firstName, surname);

      const profileMetadata = {
        first_name: firstName,
        middle_name: middleName,
        surname,
        full_name: fullName,
        username,
        location: signupForm.location || 'Nigeria',
        preferred_language:
          signupForm.preferredLanguage || DEFAULT_LANGUAGE,
        bio: `Hello! I'm ${fullName}.`,
        status_text: 'Hey there! I am using LIDA.'
      };

      // SUPABASE SIGNUP
      if (supabase) {
        const credentials = email
          ? { email, password }
          : { phone, password };

        const { data, error } = await supabase.auth.signUp({
          ...credentials,
          options: {
            data: profileMetadata
          }
        });

        if (error) throw error;

        if (!data.user) {
          throw new Error('Supabase did not return a user account.');
        }

        // Phone signup requires SMS verification.
        if (!email && phone) {
          setRecoveryIdentifier(phone);
          setRecoveryCode('');
          setVerificationPurpose('signup');
          setAuthView('verify_code');

          setAuthSuccessMsg(
            'We sent a verification code to your phone. Enter it to complete your signup.'
          );

          return;
        }

        // Email signup.
        if (data.session) {
          const profile = await getOrCreateProfile(data.user);

          setCurrentUser(profile);
          setAuthSuccessMsg(
            'Your account has been created successfully.'
          );

          triggerToast(`Welcome to LIDA, ${fullName}!`);
        } else {
          setLoginForm((previous) => ({
            ...previous,
            email
          }));

          setAuthView('login');
          setAuthSuccessMsg(
            'Your account has been created. Please check your email to confirm your account before logging in. If you do not receive the email, use the resend confirmation button.'
          );
        }

        return;
      }

      // LOCAL PREVIEW SIGNUP
      // Use this only for local testing, not real user accounts.

      const localUser = {
        id: `user-${Date.now()}`,
        ...profileMetadata,
        email,
        phone,
        password,
        avatar_url: buildAvatarUrl(fullName),
        show_location: true,
        two_factor_enabled: false,
        blocked_users: []
      };

      updateLocalCollection(STORAGE_KEYS.profiles, (previous) => {
        const emailExists = email && previous.some(
          (user) =>
            user.email?.toLowerCase() === email.toLowerCase()
        );

        const phoneExists = phone && previous.some(
          (user) => user.phone === phone
        );

        if (emailExists || phoneExists) {
          throw new Error(
            'An account with this email or phone number already exists. Please log in.'
          );
        }

        return [...previous, localUser];
      });

      setCurrentUser(localUser);
      setAuthSuccessMsg('Your account has been created successfully.');

      triggerToast(`Welcome to LIDA, ${fullName}!`);
    } catch (error) {
      setAuthError(error.message || 'Sign up failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // --------------------------------------------------
  // RESEND EMAIL CONFIRMATION
  // --------------------------------------------------

  const handleResendConfirmation = async () => {
    setAuthError('');
    setAuthSuccessMsg('');
    setAuthLoading(true);

    try {
      const email = (
        signupForm.email || loginForm.email
      ).trim().toLowerCase();

      if (!email) {
        throw new Error(
          'Please enter the email address you used to register.'
        );
      }

      if (!supabase) {
        throw new Error('Supabase is not connected.');
      }

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email
      });

      if (error) throw error;

      setAuthSuccessMsg(
        'A new confirmation email has been requested. Please check your Gmail inbox, Spam and Promotions folders.'
      );
    } catch (error) {
      setAuthError(
        error.message || 'Could not resend confirmation email.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // --------------------------------------------------
  // LOGIN
  // --------------------------------------------------

  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    setAuthError('');
    setAuthSuccessMsg('');
    setAuthLoading(true);

    try {
      const identifier = loginForm.email.trim();
      const password = loginForm.password;

      if (!identifier || !password) {
        throw new Error(
          'Please enter your email or phone number and password.'
        );
      }

      // SUPABASE LOGIN
      if (supabase) {
        const credentials = identifier.includes('@')
          ? {
              email: identifier.toLowerCase(),
              password
            }
          : {
              phone: identifier,
              password
            };

        const { data, error } =
          await supabase.auth.signInWithPassword(credentials);

        if (error) throw error;

        if (!data.user) {
          throw new Error('Login was unsuccessful.');
        }

        const profile = await getOrCreateProfile(data.user);

        setCurrentUser(profile);
        triggerToast(`Welcome back, ${profile.full_name}!`);

        return;
      }

      // LOCAL PREVIEW LOGIN

      const localUsers = readJSON(STORAGE_KEYS.profiles, []);

      const found = localUsers.find(
        (user) =>
          user.email?.toLowerCase() === identifier.toLowerCase() ||
          user.phone === identifier
      );

      if (!found) {
        throw new Error('No local preview account was found.');
      }

      if (found.password !== password) {
        throw new Error('Incorrect password. Please try again.');
      }

      setCurrentUser(found);
      triggerToast(`Welcome back, ${found.full_name}!`);
    } catch (error) {
      setAuthError(error.message || 'Login failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // --------------------------------------------------
  // SEND RECOVERY MESSAGE
  // --------------------------------------------------

  const handleSendRecoveryCode = async (e) => {
    e.preventDefault();

    setAuthError('');
    setAuthSuccessMsg('');
    setAuthLoading(true);

    try {
      const target = recoveryIdentifier.trim();

      if (!target) {
        throw new Error(
          'Please enter your email address or phone number.'
        );
      }

      if (!supabase) {
        throw new Error(
          'Password recovery requires a connected Supabase account.'
        );
      }

      // EMAIL RECOVERY: Supabase sends a recovery link.
      if (target.includes('@')) {
        const { error } =
          await supabase.auth.resetPasswordForEmail(
            target.toLowerCase(),
            {
              redirectTo: window.location.origin
            }
          );

        if (error) throw error;

        setAuthSuccessMsg(
          'If an account matches that email, a password recovery link has been sent. Open the link to choose a new password.'
        );

        return;
      }

      // PHONE RECOVERY: Supabase sends an SMS code.
      const { error } = await supabase.auth.signInWithOtp({
        phone: target,
        options: {
          shouldCreateUser: false
        }
      });

      if (error) throw error;

      setRecoveryCode('');
      setVerificationPurpose('recovery');
      setAuthView('verify_code');

      setAuthSuccessMsg(
        'If an account matches that phone number, a verification code has been sent.'
      );
    } catch (error) {
      setAuthError(
        error.message || 'Could not send the verification message.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // --------------------------------------------------
  // VERIFY PHONE CODE
  // --------------------------------------------------

  const handleVerifyRecoveryCode = async (e) => {
    e.preventDefault();

    setAuthError('');
    setAuthSuccessMsg('');
    setAuthLoading(true);

    try {
      const target = recoveryIdentifier.trim();
      const token = recoveryCode.trim();

      if (!target || !token) {
        throw new Error('Enter your verification code.');
      }

      if (!supabase) {
        throw new Error(
          'Verification requires a connected Supabase account.'
        );
      }

      if (target.includes('@')) {
        throw new Error(
          'Email recovery uses the link sent to your inbox, not a verification code.'
        );
      }

      const { data, error } = await supabase.auth.verifyOtp({
        phone: target,
        token,
        type: 'sms'
      });

      if (error) throw error;

      if (!data.user) {
        throw new Error(
          'Verification succeeded, but no user session was returned.'
        );
      }

      if (verificationPurpose === 'signup') {
        const profile = await getOrCreateProfile(data.user);

        setCurrentUser(profile);
        setAuthSuccessMsg(
          'Your phone number has been verified and your account is ready.'
        );

        triggerToast(`Welcome to LIDA, ${profile.full_name}!`);
      } else {
        setAuthView('new_password');

        setAuthSuccessMsg(
          'Your phone number has been verified. You can now create a new password.'
        );
      }
    } catch (error) {
      setAuthError(
        error.message || 'Verification failed. Please try again.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // --------------------------------------------------
  // SAVE NEW PASSWORD
  // --------------------------------------------------

  const handleSaveNewPassword = async (e) => {
    e.preventDefault();

    setAuthError('');
    setAuthSuccessMsg('');
    setAuthLoading(true);

    try {
      if (newPasswordInput.length < 6) {
        throw new Error(
          'Password must contain at least 6 characters.'
        );
      }

      if (!supabase) {
        throw new Error(
          'Password updates require a connected Supabase account.'
        );
      }

      const { error } = await supabase.auth.updateUser({
        password: newPasswordInput
      });

      if (error) throw error;

      setNewPasswordInput('');
      setRecoveryCode('');
      setRecoveryIdentifier('');
      setVerificationPurpose('recovery');

      await supabase.auth.signOut();

      setCurrentUser(null);
      setAuthView('login');

      setAuthSuccessMsg(
        'Your password has been updated. You can now log in with your new password.'
      );
    } catch (error) {
      setAuthError(
        error.message || 'Could not update your password.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // --------------------------------------------------
  // RETURN AUTH DATA
  // --------------------------------------------------

  return {
    currentUser,
    setCurrentUser,
    logout,

    authView,
    switchAuthView,

    loginForm,
    setLoginForm,

    signupForm,
    setSignupForm,

    recoveryIdentifier,
    setRecoveryIdentifier,

    recoveryCode,
    setRecoveryCode,

    newPasswordInput,
    setNewPasswordInput,

    authLoading,
    authError,
    authSuccessMsg,

    handleSignupSubmit,
    handleLoginSubmit,
    handleResendConfirmation,
    handleSendRecoveryCode,
    handleVerifyRecoveryCode,
    handleSaveNewPassword
  };
}
