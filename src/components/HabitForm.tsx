import { useState, type FormEvent } from "react";
import { HABIT_CATEGORIES, type Habit, type HabitCategory, type HabitFrequency } from "../types";

export default function HabitForm({
  userId, initial, onSave, onCancel
}: {
  userId: string;
  initial?: Habit;
  onSave: (habit: Habit) => Promise<void>;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState<HabitCategory>(initial?.category ?? "Study");
  const [frequency, setFrequency] = useState<HabitFrequency>(initial?.frequency ?? "daily");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      await onSave({
        id: initial?.id ?? crypto.randomUUID(),
        userId,
        name: name.trim(),
        description: description.trim(),
        category,
        frequency,
        isActive: initial?.isActive ?? true,
        createdAt: initial?.createdAt ?? now,
        updatedAt: now
      });
      if (!initial) {
        setName("");
        setDescription("");
        setCategory("Study");
        setFrequency("daily");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <label className="field-label">Habit name
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Practice Java for 30 minutes" maxLength={70} required />
      </label>
      <label className="field-label">Short description
        <textarea className="field textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add a little context (optional)" rows={2} maxLength={240} />
      </label>
      <div className="form-grid">
        <label className="field-label">Category
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value as HabitCategory)}>
            {HABIT_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="field-label">Frequency
          <select className="field" value={frequency} onChange={(e) => setFrequency(e.target.value as HabitFrequency)}>
            <option value="daily">Every day</option>
            <option value="weekly">Once per week</option>
          </select>
        </label>
      </div>
      <div className="form-actions">
        {onCancel && <button type="button" className="button button-ghost" onClick={onCancel}>Cancel</button>}
        <button className="button button-primary" disabled={saving}>{saving ? "Saving…" : initial ? "Save changes" : "Add habit"}</button>
      </div>
    </form>
  );
}
