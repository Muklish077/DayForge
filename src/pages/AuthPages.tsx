import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Flame, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="auth-page">
      <Link to="/" className="auth-brand"><span className="brand-mark"><Flame size={19} /></span>DayForge</Link>
      <div className="auth-card">
        <div className="auth-heading"><div className="auth-icon"><ShieldCheck size={21} /></div><h1>{title}</h1><p>{subtitle}</p></div>
        {children}
      </div>
      <div className="auth-foot">Your progress belongs to you.</div>
    </div>
  );
}

export function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use a password with at least 8 characters.");
    if (password !== confirm) return setError("Your passwords do not match.");
    if (!terms) return setError("Please accept the terms to continue.");
    setBusy(true);
    try {
      await signUp(name, email.trim(), password);
      navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthShell title="Create your account" subtitle="A fresh start for the habits you want to build.">
    <form className="form-stack" onSubmit={submit}>
      <label className="field-label">Full name <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required maxLength={60} /></label>
      <label className="field-label">Email address <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
      <label className="field-label">Password <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8} /></label>
      <label className="field-label">Confirm password <input className="field" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Enter your password again" required /></label>
      <label className="terms-check"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} /><span>I agree to use DayForge responsibly and understand that my habit data is stored on this device.</span></label>
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
  </AuthShell>;
}

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthShell title="Welcome back" subtitle="Log in and keep your momentum going.">
    <form className="form-stack" onSubmit={submit}>
      <label className="field-label">Email address <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
      <label className="field-label">Password
        <div className="password-wrap"><input className="field" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" required /><button type="button" className="password-toggle" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div>
      </label>
      <div className="form-inline"><span className="muted-small">Use your verified email address.</span><Link to="/forgot-password">Forgot password?</Link></div>
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
    </form>
    <p className="auth-switch"><Link to={`/verify-email?email=${encodeURIComponent(email.trim())}`}>Verify your email</Link></p>
    <p className="auth-switch">New to DayForge? <Link to="/register">Create an account</Link></p>
  </AuthShell>;
}

export function VerifyEmailPage() {
  const { resendVerification, verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function verify(event: FormEvent) {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    try {
      await verifyEmail(email.trim(), otp.trim());
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify email.");
    } finally { setBusy(false); }
  }

  async function resend() {
    setError(""); setMessage(""); setBusy(true);
    try {
      await resendVerification(email.trim());
      setMessage("Check your inbox and spam folder for a verification code.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the code.");
    } finally { setBusy(false); }
  }

  return <AuthShell title="Verify your email" subtitle="Enter the code sent to your email address.">
    <div className="verify-illustration"><div><Mail size={27} /></div></div>
    <form className="form-stack" onSubmit={verify}>
      <label className="field-label">Email address <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label className="field-label">Verification code <input className="field" value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" autoComplete="one-time-code" required /></label>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? "Please wait…" : "Verify email"}</button>
      <button type="button" className="button button-light button-full" disabled={busy || !email.trim()} onClick={() => void resend()}>Resend verification code</button>
    </form>
    <p className="auth-switch"><Link to="/login">Back to login</Link></p>
  </AuthShell>;
}

export function AuthCallbackPage() {
  return <AuthShell title="Email verification" subtitle="DayForge now uses a verification code.">
    <div className="verify-illustration"><div><CheckCircle2 size={28} /></div></div>
    <p className="verify-copy">If you have not verified your Neon account, request a new code. Links from the old authentication service no longer work here.</p>
    <Link className="button button-primary button-full" to="/verify-email">Verify email</Link>
    <p className="auth-switch"><Link to="/login">Go to login</Link></p>
  </AuthShell>;
}

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    try {
      await sendPasswordReset(email.trim());
      navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reset email.");
    } finally { setBusy(false); }
  }
  return <AuthShell title="Reset your password" subtitle="Request a code to choose a new password.">
    <form className="form-stack" onSubmit={submit}>
      <label className="field-label">Email address <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? "Sending…" : "Send reset code"}</button>
    </form>
    <p className="auth-switch"><Link to="/login"><ArrowLeft size={14} /> Back to login</Link></p>
  </AuthShell>;
}

export function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(""); setMessage("");
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await updatePassword(email.trim(), otp.trim(), password);
      setMessage("Password updated successfully.");
      window.setTimeout(() => navigate("/login"), 1200);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update password."); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Choose a new password" subtitle="If the account exists, check your email for a reset code.">
    <form className="form-stack" onSubmit={submit}>
      <label className="field-label">Email address <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label className="field-label">Reset code <input className="field" value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" autoComplete="one-time-code" required /></label>
      <label className="field-label">New password <input className="field" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      <label className="field-label">Confirm new password <input className="field" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required /></label>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? "Updating…" : "Update password"}</button>
      <Link to="/forgot-password">Request a new reset code</Link>
    </form>
  </AuthShell>;
}
