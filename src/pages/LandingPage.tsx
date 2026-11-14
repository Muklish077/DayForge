import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Check, Flame, ShieldCheck, Sparkles, Target, TrendingUp } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-nav wrap">
        <Link to="/" className="brand-lockup"><span className="brand-mark"><Flame size={20} /></span><span>DayForge</span></Link>
        <div className="landing-nav-actions">
          <Link to="/login" className="nav-login">Log in</Link>
          <Link to="/register" className="button button-primary button-small">Get started <ArrowRight size={16} /></Link>
        </div>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> YOUR ROUTINE, REFORGED</div>
          <h1>Small habits.<br /><span>Stronger days.</span></h1>
          <p className="hero-description">Build consistency one day at a time. DayForge gives you a calm, focused space to track habits, reflect on your progress, and get back on track when life happens.</p>
          <div className="hero-actions">
            <Link to="/register" className="button button-primary">Start building better habits <ArrowRight size={17} /></Link>
            <Link to="/login" className="button button-light">I already have an account</Link>
          </div>
          <div className="hero-proof"><ShieldCheck size={17} /><span>Your personal habit data stays on your device.</span></div>
        </div>
        <div className="hero-visual">
          <div className="dashboard-preview">
            <div className="preview-top"><div><span className="preview-kicker">MONDAY, YOUR RESET</span><h3>Good morning 👋</h3><p>Make today count, one step at a time.</p></div><div className="preview-avatar">DF</div></div>
            <div className="preview-stats">
              <div><span>Today's progress</span><strong>75%</strong><div className="progress-track"><i style={{width:"75%"}} /></div></div>
              <div className="preview-streak"><Flame size={19} /><strong>5 days</strong><span>current streak</span></div>
            </div>
            <div className="preview-section-title">TODAY'S HABITS <span>3 of 4 done</span></div>
            {[
              ["Read 10 pages", "Reading", true],
              ["Practice coding", "Coding", true],
              ["Morning walk", "Fitness", true],
              ["Plan tomorrow", "Personal", false]
            ].map(([name, category, done]) => (
              <div className="preview-habit" key={String(name)}>
                <span className={`preview-check ${done ? "done" : ""}`}>{done ? <Check size={13} /> : null}</span>
                <span className="preview-habit-name">{name}</span><small>{category}</small>
              </div>
            ))}
            <div className="preview-footer"><TrendingUp size={16} /> You're building momentum. Keep going!</div>
          </div>
          <div className="floating-chip chip-one"><Target size={16} /> One day at a time</div>
          <div className="floating-chip chip-two"><BarChart3 size={16} /> Progress you can see</div>
        </div>
      </section>

      <section className="feature-strip wrap">
        <div><Target size={21} /><strong>Build habits</strong><span>Make your routines visible.</span></div>
        <div><BarChart3 size={21} /><strong>See progress</strong><span>Understand your momentum.</span></div>
        <div><Sparkles size={21} /><strong>Start again</strong><span>Missed a day? Come back.</span></div>
      </section>

      <section className="landing-bottom wrap">
        <div><span className="eyebrow">MADE FOR REAL LIFE</span><h2>Consistency isn't<br />about being perfect.</h2></div>
        <p>Some days will be busy. Some plans will change. DayForge is designed to help you return to the habits that matter, without guilt or pressure.</p>
      </section>
      <footer className="landing-footer wrap"><span>© {new Date().getFullYear()} DayForge</span><span>Built for progress, not perfection.</span></footer>
    </div>
  );
}
