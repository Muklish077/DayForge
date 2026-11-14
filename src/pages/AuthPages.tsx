import { useEffect, useState, type FormEvent, type ReactNode } from "react";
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
    <p className="auth-switch">New to DayForge? <Link to="/register">Create an account</Link></p>
  </AuthShell>;
}

export function VerifyEmailPage() {
  const { resendVerification } = useAuth();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function resend(event: FormEvent) {
    event.preventDefault();
    setError(""); setMessage(""); setBusy(true);
    try {
      await resendVerification(email.trim());
      setMessage("A new verification email has been requested. Check your inbox and spam folder.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the email.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthShell title="Check your inbox" subtitle="One more step! Verify your email to activate your DayForge account.">
    <div className="verify-illustration"><div><Mail size={27} /></div></div>
    <p className="verify-copy">We've sent a verification link to your email address. Open the email and click the link to confirm your account.</p>
    <form className="form-stack" onSubmit={resend}>
      <label className="field-label">Email address <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? "Sending…" : "Resend verification email"}</button>
    </form>
    <p className="auth-switch"><Link to="/login">Back to login</Link></p>
  </AuthShell>;
}

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("Confirming your email…");
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      const { supabase } = await import("../services/supabase");
      if (!supabase) {
        if (active) setStatus("Authentication is not configured yet.");
        return;
      }
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error) setStatus(error.message);
      else if (data.session?.user.email_confirmed_at || data.session?.user.confirmed_at) {
        setStatus("Your email has been verified. Taking you to DayForge…");
        window.setTimeout(() => navigate("/app"), 900);
      } else {
        setStatus("Your email link was opened. Please log in to continue.");
      }
    }, 400);
    return () => { active = false; window.clearTimeout(timer); };
  }, [navigate]);

  return <AuthShell title="Email verification" subtitle="We're checking your confirmation link.">
    <div className="verify-illustration"><div><CheckCircle2 size={28} /></div></div>
    <p className="verify-copy">{status}</p>
    <Link className="button button-primary button-full" to="/login">Go to login</Link>
  </AuthShell>;
}

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    try {
      await sendPasswordReset(email.trim());
      setMessage("If an account exists for this email, a password reset link has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reset email.");
    } finally { setBusy(false); }
  }
  return <AuthShell title="Reset your password" subtitle="We'll send you a secure link to choose a new password.">
    <form className="form-stack" onSubmit={submit}>
      <label className="field-label">Email address <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
    </form>
    <p className="auth-switch"><Link to="/login"><ArrowLeft size={14} /> Back to login</Link></p>
  </AuthShell>;
}

export function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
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
      await updatePassword(password);
      setMessage("Password updated successfully.");
      window.setTimeout(() => navigate("/login"), 1200);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update password."); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Choose a new password" subtitle="Make sure it's strong and easy for you to remember.">
    <form className="form-stack" onSubmit={submit}>
      <label className="field-label">New password <input className="field" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      <label className="field-label">Confirm new password <input className="field" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required /></label>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <button className="button button-primary button-full" disabled={busy}>{busy ? "Updating…" : "Update password"}</button>
    </form>
  </AuthShell>;
}
