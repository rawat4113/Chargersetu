import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck, UserRoundPlus } from 'lucide-react';
import { apiFetch, setCsrfToken } from '../core/api/client';
import './auth.css';

type AuthUser = { id: number; username: string; full_name: string; role: 'admin' | 'employee'; is_active: boolean; permissions: string[] };
type AuthStatus = { setup_required: boolean; setup_available: boolean };
type AuthPayload = { user: AuthUser; csrf_token: string };
type AuthContextValue = { user: AuthUser; logout: () => Promise<void>; updateUser: (user: AuthUser) => void };
const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [phase, setPhase] = useState<'checking' | 'setup' | 'login' | 'bootstrap-missing' | 'connection-error'>('checking');
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let alive = true;
    setPhase('checking');
    setError('');
    void (async () => {
      try {
        const status = await apiFetch<AuthStatus>('/auth/status');
        if (!alive) return;
        if (status.setup_required) {
          setPhase(status.setup_available ? 'setup' : 'bootstrap-missing');
          return;
        }
        try {
          const current = await apiFetch<AuthPayload>('/auth/me');
          if (!alive) return;
          setCsrfToken(current.csrf_token);
          setUser(current.user);
          setPhase('login');
        } catch {
          if (!alive) return;
          setCsrfToken('');
          setUser(null);
          setPhase('login');
        }
      } catch (cause) {
        if (!alive) return;
        setError(cause instanceof Error ? cause.message : 'Could not reach the login service.');
        setPhase('connection-error');
      }
    })();
    return () => { alive = false; };
  }, [reload]);

  useEffect(() => {
    const expired = () => { setCsrfToken(''); setUser(null); setPhase('login'); };
    window.addEventListener('csms:unauthorized', expired);
    return () => window.removeEventListener('csms:unauthorized', expired);
  }, []);

  const acceptLogin = (payload: AuthPayload) => {
    setCsrfToken(payload.csrf_token);
    setUser(payload.user);
    setPhase('login');
  };

  const logout = async () => {
    try { await apiFetch<void>('/auth/logout', { method: 'POST' }); } catch { /* clear local state even if the session already expired */ }
    setCsrfToken('');
    setUser(null);
  };

  if (user) return <AuthContext.Provider value={{ user, logout, updateUser: setUser }}>{children}</AuthContext.Provider>;
  if (phase === 'checking') return <div className="auth-page"><div className="auth-card auth-loading"><Brand/><span className="auth-spinner"/><p>Checking your sign-in…</p></div></div>;
  if (phase === 'connection-error') return <div className="auth-page"><div className="auth-card"><Brand/><div className="auth-icon"><ShieldCheck size={19}/></div><h1>Sign-in service unavailable</h1><p className="auth-copy">The login service could not be reached. Please make sure the local API is running, then try again.</p><div className="auth-error">{error}</div><button className="auth-submit" onClick={() => setReload(value => value + 1)}>Retry <ArrowRight size={15}/></button></div></div>;
  if (phase === 'bootstrap-missing') return <div className="auth-page"><div className="auth-card"><Brand/><div className="auth-icon"><UserRoundPlus size={19}/></div><h1>Create your first account</h1><p className="auth-copy">No account exists yet. Add a normal username and password in the local setup configuration, then refresh this page.</p><button className="auth-submit" onClick={() => setReload(value => value + 1)}>Check again <ArrowRight size={15}/></button></div></div>;
  return <AuthScreen setup={phase === 'setup'} onSuccess={acceptLogin} onRetry={() => setReload(value => value + 1)}/>;
}

function AuthScreen({ setup, onSuccess, onRetry }: { setup: boolean; onSuccess: (payload: AuthPayload) => void; onRetry: () => void }) {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (setup && password !== confirmPassword) { setMessage('The passwords do not match.'); return; }
    setBusy(true);
    try {
      const payload = setup
        ? await apiFetch<AuthPayload>('/auth/setup', { method: 'POST', body: JSON.stringify({ username, full_name: fullName, password }) })
        : await apiFetch<AuthPayload>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      onSuccess(payload);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message.replace(/^\{"detail":"|"\}$/g, '') : 'Sign-in failed. Please try again.');
    } finally { setBusy(false); }
  };

  return <main className="auth-page">
    <section className="auth-card">
      <Brand/>
      <h1>{setup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="auth-copy">{setup ? 'Create an account to get started.' : 'Sign in to your account to continue'}</p>
      <form className="auth-form" onSubmit={submit}>
        {setup && <label className="auth-field"><span>Full name</span><input autoComplete="name" required minLength={2} maxLength={120} value={fullName} onChange={event => setFullName(event.target.value)} placeholder="Enter your full name"/></label>}
        <label className="auth-field"><span>Username</span><input autoComplete="username" required minLength={3} maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,39}" value={username} onChange={event => setUsername(event.target.value)} placeholder="Enter your username"/></label>
        <label className="auth-field"><span>Password</span><div className="auth-password"><input type={showPassword ? 'text' : 'password'} autoComplete={setup ? 'new-password' : 'current-password'} required minLength={12} maxLength={256} value={password} onChange={event => setPassword(event.target.value)} placeholder={setup ? 'At least 12 characters' : 'Enter your password'}/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={15}/> : <Eye size={15}/>}</button></div></label>
        {setup && <label className="auth-field"><span>Confirm password</span><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={12} maxLength={256} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Re-enter your password"/></label>}
        {message && <div className="auth-error" role="alert">{message}</div>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : setup ? 'Create account' : 'Sign in'} {!busy && <ArrowRight size={15}/>}</button>
      </form>
      {!setup && <button className="auth-forgot" type="button" onClick={() => setMessage('Password reset is not configured yet. Contact your workspace owner.')}>Forgot password?</button>}
      {setup && <button className="auth-retry" type="button" onClick={onRetry}>Refresh sign-in status</button>}
    </section>
    <footer className="auth-footer">CHARGERSETU <span>·</span> NETWORK OPERATIONS</footer>
  </main>;
}

function Brand() {
  return <div className="auth-brand"><span className="auth-brand-mark" aria-label="ChargerSetu"/></div>;
}
