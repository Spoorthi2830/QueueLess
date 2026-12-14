import { useMemo, useState } from 'react';
import Icon from './Icon.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: 'Start typing' };

  const score = [
    password.length >= 8,
    password.length >= 12,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  if (score <= 2) return { score: Math.max(score, 1), label: 'Could be stronger' };
  if (score <= 3) return { score, label: 'Getting stronger' };
  return { score, label: 'Strong password' };
}

function StatusPill({ status }) {
  const labels = {
    checking: 'Checking secure connection',
    connected: 'Database connected',
    disconnected: 'Database disconnected',
    offline: 'Backend unavailable',
  };

  return (
    <div className={`status-pill status-${status}`} role="status">
      <span className="status-dot" />
      {labels[status] || labels.checking}
    </div>
  );
}

function AuthScreen({ mode, onModeChange, onLogin, onRegister, onNotify, apiStatus }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';

  const emailError = useMemo(() => {
    if (!touched.email) return '';
    if (!email.trim()) return 'Email is required.';
    if (!emailPattern.test(email.trim())) return 'Enter a valid email address.';
    return '';
  }, [email, touched.email]);

  const passwordError = useMemo(() => {
    if (!touched.password) return '';
    if (!password) return 'Password is required.';
    if (isRegister && password.length < 8) return 'Use at least 8 characters.';
    if (isRegister && new TextEncoder().encode(password).length > 72) {
      return 'Use no more than 72 bytes.';
    }
    return '';
  }, [isRegister, password, touched.password]);

  const confirmError = useMemo(() => {
    if (!isRegister || !touched.confirmPassword) return '';
    if (!confirmPassword) return 'Please confirm your password.';
    if (password !== confirmPassword) return 'These passwords do not match.';
    return '';
  }, [confirmPassword, isRegister, password, touched.confirmPassword]);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  function changeMode(nextMode) {
    setPassword('');
    setConfirmPassword('');
    setTouched({});
    onModeChange(nextMode);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched({ email: true, password: true, confirmPassword: true });

    const currentEmailError = !email.trim()
      ? 'Email is required.'
      : !emailPattern.test(email.trim())
        ? 'Enter a valid email address.'
        : '';
    const currentPasswordError = !password
      ? 'Password is required.'
      : isRegister && password.length < 8
        ? 'Use at least 8 characters.'
        : isRegister && new TextEncoder().encode(password).length > 72
          ? 'Use no more than 72 bytes.'
          : '';
    const currentConfirmError = isRegister && password !== confirmPassword
      ? 'Make sure both passwords match.'
      : '';

    if (currentEmailError || currentPasswordError || currentConfirmError) return;

    setSubmitting(true);
    try {
      const credentials = { email: email.trim(), password };
      if (isRegister) await onRegister(credentials);
      else await onLogin(credentials);
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      onNotify(error.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-atmosphere auth-atmosphere-one" aria-hidden="true" />
      <div className="auth-atmosphere auth-atmosphere-two" aria-hidden="true" />

      <section className="auth-story" aria-label="Welcome to Orbit">
        <header className="brand-lockup">
          <div className="brand-mark" aria-hidden="true"><span>O</span></div>
          <span className="brand-name">orbit<span className="brand-period">.</span></span>
          <span className="brand-divider" />
          <span className="brand-caption">your personal space</span>
        </header>

        <div className="story-copy">
          <p className="story-eyebrow"><span className="eyebrow-line" />A CALMER WAY TO SIGN IN</p>
          <h1>Make room for <span>what matters.</span></h1>
          <p className="story-description">
            One secure place for your account. Sign in, see your profile, and keep your work moving.
          </p>

          <div className="story-points" aria-label="Account features">
            <div className="story-point"><span className="story-point-icon"><Icon name="shield" size={18} /></span><span>Private by default</span></div>
            <div className="story-point"><span className="story-point-icon"><Icon name="spark" size={18} /></span><span>Simple, focused workspace</span></div>
          </div>
        </div>

        <div className="orbit-art" aria-hidden="true">
          <div className="orbit-ring orbit-ring-outer" />
          <div className="orbit-ring orbit-ring-middle" />
          <div className="orbit-ring orbit-ring-inner" />
          <div className="orbit-core"><Icon name="spark" size={27} /></div>
          <div className="orbit-satellite orbit-satellite-top" />
          <div className="orbit-satellite orbit-satellite-bottom" />
          <div className="orbit-glass-chip"><span className="chip-check"><Icon name="check" size={13} /></span><span>All in your orbit</span></div>
        </div>

        <footer className="story-footer">
          <span>Thoughtfully made for your next idea.</span>
          <span className="story-footer-mark"><Icon name="spark" size={15} /></span>
        </footer>
      </section>

      <section className="auth-panel" aria-label={isRegister ? 'Create your account' : 'Sign in to your account'}>
        <div className="auth-panel-top"><StatusPill status={apiStatus} /><span className="panel-index">01 <i /> 02</span></div>

        <div className="auth-card-wrap">
          <section key={mode} className="auth-card" aria-labelledby="auth-title">
            <div className="mobile-brand-lockup" aria-hidden="true">
              <div className="brand-mark"><span>O</span></div>
              <span className="brand-name">orbit<span className="brand-period">.</span></span>
            </div>

            <div className="auth-heading">
              <p className="eyebrow">{isRegister ? 'START FRESH' : 'WELCOME BACK'}</p>
              <h2 id="auth-title">{isRegister ? 'Create your account' : 'Sign in to Orbit'}</h2>
              <p>{isRegister ? 'A few details and your space is ready.' : 'Good to have you here. Pick up where you left off.'}</p>
            </div>

            <div className="auth-mode-switch" role="group" aria-label="Account access">
              <button type="button" aria-pressed={!isRegister} className={!isRegister ? 'active' : ''} onClick={() => changeMode('login')}>Sign in</button>
              <button type="button" aria-pressed={isRegister} className={isRegister ? 'active' : ''} onClick={() => changeMode('register')}>Create account</button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="field-group">
                <label htmlFor="email">Email address</label>
                <div className={`input-wrap ${emailError ? 'has-error' : ''}`}>
                  <span className="input-icon"><Icon name="mail" size={18} /></span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setTouched((current) => ({ ...current, email: true }));
                    }}
                    onBlur={() => setTouched((current) => ({ ...current, email: true }))}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'email-error' : undefined}
                    required
                  />
                </div>
                {emailError && <p className="field-error" id="email-error" role="alert">{emailError}</p>}
              </div>

              <div className="field-group">
                <div className="field-label-row">
                  <label htmlFor="password">Password</label>
                  {isRegister && <span className="field-hint">8+ characters</span>}
                </div>
                <div className={`input-wrap ${passwordError ? 'has-error' : ''}`}>
                  <span className="input-icon"><Icon name="lock" size={18} /></span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setTouched((current) => ({ ...current, password: true }));
                    }}
                    onBlur={() => setTouched((current) => ({ ...current, password: true }))}
                    aria-invalid={Boolean(passwordError)}
                    aria-describedby={[
                      passwordError ? 'password-error' : null,
                      isRegister ? 'password-strength' : null,
                    ].filter(Boolean).join(' ') || undefined}
                    required
                  />
                  <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                  </button>
                </div>
                {passwordError && <p className="field-error" id="password-error" role="alert">{passwordError}</p>}
                {isRegister && (
                  <div className="strength-row" id="password-strength" aria-live="polite">
                    <div className="strength-meter" role="meter" aria-label="Password strength" aria-valuemin="0" aria-valuemax="5" aria-valuenow={strength.score}>
                      {[1, 2, 3, 4, 5].map((segment) => <span key={segment} className={segment <= strength.score ? `filled strength-${strength.score}` : ''} />)}
                    </div>
                    <span className={strength.score >= 4 ? 'strength-label strong' : 'strength-label'}>{strength.label}</span>
                  </div>
                )}
              </div>

              {isRegister && (
                <div className="field-group confirm-field">
                  <label htmlFor="confirm-password">Confirm password</label>
                  <div className={`input-wrap ${confirmError ? 'has-error' : ''}`}>
                    <span className="input-icon"><Icon name="lock" size={18} /></span>
                    <input
                      id="confirm-password"
                      name="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Type it one more time"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        setTouched((current) => ({ ...current, confirmPassword: true }));
                      }}
                      onBlur={() => setTouched((current) => ({ ...current, confirmPassword: true }))}
                      aria-invalid={Boolean(confirmError)}
                      aria-describedby={confirmError ? 'confirm-password-error' : undefined}
                      required
                    />
                    <button className="password-toggle" type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'} aria-pressed={showConfirmPassword}>
                      <Icon name={showConfirmPassword ? 'eyeOff' : 'eye'} size={18} />
                    </button>
                  </div>
                  {confirmError && <p className="field-error" id="confirm-password-error" role="alert">{confirmError}</p>}
                </div>
              )}

              <button className="button button-primary submit-button" type="submit" disabled={submitting} aria-busy={submitting}>
                {submitting ? <><span className="button-spinner" aria-hidden="true" />{isRegister ? 'Creating your space' : 'Signing you in'}</> : <>{isRegister ? 'Create account' : 'Sign in'}<Icon name="arrow" size={18} /></>}
              </button>
            </form>

            <p className="auth-note"><Icon name="shield" size={15} /> Your password is protected and never shown in your profile.</p>
            <p className="auth-switch-copy">
              {isRegister ? 'Already have a space?' : 'New around here?'}{' '}
              <button type="button" onClick={() => changeMode(isRegister ? 'login' : 'register')}>
                {isRegister ? 'Sign in instead' : 'Create an account'}
              </button>
            </p>
          </section>
        </div>

        <footer className="auth-panel-footer"><span>Secure account access</span><span className="footer-dot" /><span>Powered by your MERN backend</span></footer>
      </section>
    </main>
  );
}

export default AuthScreen;
