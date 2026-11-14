import { useEffect, useState, type FormEvent } from "react";
import { format, parseISO } from "date-fns";
import { BookHeart, CalendarDays, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getReflection, getReflections, saveReflection } from "../services/localDatabase";
import type { Reflection } from "../types";
import { todayKey } from "../utils/dates";

export default function ReflectionPage() {
  const { user } = useAuth();
  const [date, setDate] = useState(todayKey());
  const [accomplishments, setAccomplishments] = useState("");
  const [wentWell, setWentWell] = useState("");
  const [improvements, setImprovements] = useState("");
  const [history, setHistory] = useState<Reflection[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadHistory() {
    if (!user) return;
    const [current, all] = await Promise.all([getReflection(user.id, date), getReflections(user.id)]);
    setAccomplishments(current?.accomplishments ?? "");
    setWentWell(current?.wentWell ?? "");
    setImprovements(current?.improvements ?? "");
    setHistory(all.sort((a,b) => b.date.localeCompare(a.date)));
  }
  useEffect(() => { void loadHistory(); }, [user?.id, date]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setSaving(true); setMessage("");
    try {
      const item: Reflection = {
        id: `${user.id}:${date}`,
        userId: user.id,
        date,
        accomplishments,
        wentWell,
        improvements,
        updatedAt: new Date().toISOString()
      };
      await saveReflection(item);
      setMessage("Your reflection has been saved on this device.");
      await loadHistory();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your reflection.");
    } finally { setSaving(false); }
  }

  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">PAUSE · NOTICE · LEARN</div><h1>Daily reflection</h1><p>A few thoughtful minutes can turn experience into progress.</p></div><div className="week-range"><BookHeart size={17} /> Your private journal</div></div>
    <div className="dashboard-grid reflection-grid">
      <section className="panel reflection-editor">
        <div className="panel-heading"><div><h2>Look back on your day</h2><p>Your reflections are saved locally on this device.</p></div></div>
        <form className="form-stack" onSubmit={submit}>
          <label className="field-label">Reflection date <input className="field date-field" type="date" value={date} max={todayKey()} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="field-label">What did I accomplish today?<textarea className="field textarea reflection-textarea" value={accomplishments} onChange={(e) => setAccomplishments(e.target.value)} placeholder="Big or small, what did you get done?" rows={4} /></label>
          <label className="field-label">What went well?<textarea className="field textarea reflection-textarea" value={wentWell} onChange={(e) => setWentWell(e.target.value)} placeholder="What felt good or worked out?" rows={3} /></label>
          <label className="field-label">What could I improve tomorrow?<textarea className="field textarea reflection-textarea" value={improvements} onChange={(e) => setImprovements(e.target.value)} placeholder="One small thing you can try differently…" rows={3} /></label>
          {message && <div className="alert alert-success">{message}</div>}
          <button className="button button-primary" disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save reflection"}</button>
        </form>
      </section>
      <section className="panel history-panel">
        <div className="panel-heading"><div><h2>Past reflections</h2><p>Revisit what you've learned.</p></div><CalendarDays size={19} className="muted-icon" /></div>
        {history.length ? <div className="reflection-history">{history.map((item) => <button className={`history-item ${item.date === date ? "selected" : ""}`} key={item.id} onClick={() => setDate(item.date)}><span>{format(parseISO(item.date), "EEE, MMM d, yyyy")}</span><strong>{item.accomplishments || item.wentWell || item.improvements || "A quiet day of reflection"}</strong><small>{item.accomplishments || item.wentWell || item.improvements ? "Open reflection" : "No notes added"}</small></button>)}</div> : <div className="empty-state compact-empty"><div className="empty-icon"><BookHeart size={21} /></div><strong>Your journal begins today</strong><p>Save a reflection and it will appear here.</p></div>}
      </section>
    </div>
  </div>;
}
