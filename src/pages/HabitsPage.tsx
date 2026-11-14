import { useEffect, useState } from "react";
import { Archive, Check, Edit3, Plus, Target, Trash2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getHabits, saveHabit, removeHabit } from "../services/localDatabase";
import type { Habit } from "../types";
import HabitForm from "../components/HabitForm";

export default function HabitsPage() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!user) return;
    setHabits(await getHabits(user.id));
    setLoading(false);
  }
  useEffect(() => { void load(); }, [user?.id]);

  async function save(item: Habit) {
    await saveHabit(item);
    setEditing(null); setShowForm(false);
    await load();
  }
  async function toggleActive(habit: Habit) {
    await saveHabit({ ...habit, isActive: !habit.isActive, updatedAt: new Date().toISOString() });
    await load();
  }
  async function deleteItem(habit: Habit) {
    if (!user || !window.confirm(`Delete "${habit.name}" and its completion history? This cannot be undone.`)) return;
    await removeHabit(user.id, habit.id);
    await load();
  }

  if (loading) return <div className="loading-panel"><div className="spinner" />Loading habits…</div>;
  const active = habits.filter((item) => item.isActive);
  const archived = habits.filter((item) => !item.isActive);

  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">YOUR ROUTINES</div><h1>My habits</h1><p>Create simple routines you can return to every day.</p></div><button className="button button-primary" onClick={() => { setEditing(null); setShowForm(true); }}><Plus size={17} /> Add habit</button></div>
    {(showForm || editing) && <section className="panel form-panel"><div className="panel-heading"><div><h2>{editing ? "Edit habit" : "Create a habit"}</h2><p>Keep it clear, specific, and achievable.</p></div><button className="icon-button" onClick={() => { setEditing(null); setShowForm(false); }} aria-label="Close form"><X size={18} /></button></div><HabitForm userId={user!.id} initial={editing ?? undefined} onSave={save} onCancel={() => { setEditing(null); setShowForm(false); }} /></section>}
    <section className="panel">
      <div className="panel-heading"><div><h2>Active habits <span className="inline-count">{active.length}</span></h2><p>These appear in your daily and weekly tracking.</p></div></div>
      {active.length ? <div className="manage-list">{active.map((habit) => <HabitManageRow key={habit.id} habit={habit} onEdit={() => { setEditing(habit); setShowForm(false); window.scrollTo({top:0,behavior:"smooth"}); }} onToggle={() => void toggleActive(habit)} onDelete={() => void deleteItem(habit)} />)}</div> : <div className="empty-state"><div className="empty-icon"><Target size={22} /></div><strong>Your habit list starts here</strong><p>Add one small routine you'd like to make part of your life.</p><button className="button button-primary button-small" onClick={() => setShowForm(true)}><Plus size={15} /> Add your first habit</button></div>}
    </section>
    {archived.length > 0 && <section className="panel"><div className="panel-heading"><div><h2>Paused habits <span className="inline-count">{archived.length}</span></h2><p>Bring a habit back whenever you're ready.</p></div></div><div className="manage-list">{archived.map((habit) => <HabitManageRow key={habit.id} habit={habit} onEdit={() => { setEditing(habit); setShowForm(false); }} onToggle={() => void toggleActive(habit)} onDelete={() => void deleteItem(habit)} />)}</div></section>}
  </div>;
}

function HabitManageRow({ habit, onEdit, onToggle, onDelete }: { habit: Habit; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  return <div className="manage-row">
    <div className="manage-habit-icon"><Target size={18} /></div>
    <div className="manage-main"><strong>{habit.name}</strong><span>{habit.category} · {habit.frequency === "daily" ? "Every day" : "Once per week"}{habit.description ? ` · ${habit.description}` : ""}</span></div>
    <span className={`badge ${habit.isActive ? "badge-green" : "badge-muted"}`}>{habit.isActive ? "Active" : "Paused"}</span>
    <div className="row-actions"><button className="icon-button" onClick={onEdit} title="Edit"><Edit3 size={16} /></button><button className="icon-button" onClick={onToggle} title={habit.isActive ? "Pause" : "Activate"}>{habit.isActive ? <Archive size={16} /> : <Check size={16} />}</button><button className="icon-button danger-hover" onClick={onDelete} title="Delete"><Trash2 size={16} /></button></div>
  </div>;
}
