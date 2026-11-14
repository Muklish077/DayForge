import { useEffect, useState, type ChangeEvent } from "react";
import { AlertTriangle, Download, HardDrive, Moon, Save, ShieldCheck, Sun, Trash2, Upload } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { deleteUserData, getLocalProfile, saveLocalProfile } from "../services/localDatabase";
import { downloadBackup, restoreBackup } from "../utils/backup";

export default function SettingsPage() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [storage, setStorage] = useState<string>("Checking…");
  const [dark, setDark] = useState(document.documentElement.classList.contains("dark"));

  useEffect(() => {
    if (!user) return;
    getLocalProfile(user.id).then((profile) => setName(profile?.displayName ?? ""));
    if ("storage" in navigator && navigator.storage?.estimate) {
      navigator.storage.estimate().then((estimate) => {
        const used = estimate.usage ?? 0;
        setStorage(`${(used / 1024 / 1024).toFixed(2)} MB used${estimate.quota ? ` of ${(estimate.quota / 1024 / 1024).toFixed(0)} MB available` : ""}`);
      }).catch(() => setStorage("Browser storage estimate unavailable"));
    } else setStorage("Storage estimate not supported by this browser");
  }, [user?.id]);

  async function saveName() {
    if (!user) return;
    setSaving(true); setMessage("");
    try {
      await saveLocalProfile({ userId: user.id, displayName: name.trim(), updatedAt: new Date().toISOString() });
      setMessage("Your display name has been saved on this device.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save your name."); }
    finally { setSaving(false); }
  }

  async function exportData() {
    if (!user) return;
    try { await downloadBackup(user.id); setMessage("Your backup file has been created."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not export your data."); }
  }

  async function importData(event: ChangeEvent<HTMLInputElement>) {
    if (!user || !event.target.files?.[0]) return;
    const file = event.target.files[0];
    event.target.value = "";
    if (!window.confirm("Import this backup into the current account? Matching records will be updated; other local records will be kept.")) return;
    try { await restoreBackup(file, user.id); setMessage("Backup imported successfully."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not import this backup."); }
  }

  async function deleteData() {
    if (!user) return;
    const confirmed = window.confirm("Permanently delete all DayForge habits, completion logs, reflections, and local profile data for this account on this device? Export a backup first if you may need it.");
    if (!confirmed) return;
    const second = window.confirm("This cannot be undone. Delete this account's local DayForge data now?");
    if (!second) return;
    await deleteUserData(user.id);
    setName("");
    setMessage("This account's local DayForge data has been deleted from this device.");
  }

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("dayforge-theme", next ? "dark" : "light");
  }

  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">YOUR ACCOUNT · YOUR DEVICE</div><h1>Settings</h1><p>Manage your local profile, appearance, and personal data.</p></div></div>
    <div className="settings-grid">
      <section className="panel settings-panel">
        <div className="panel-heading"><div><h2>Profile</h2><p>Your display name is stored locally.</p></div><div className="settings-icon"><ShieldCheck size={19} /></div></div>
        <label className="field-label">Account email <input className="field" value={user?.email ?? ""} disabled /></label>
        <label className="field-label">Display name <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="What should DayForge call you?" maxLength={60} /></label>
        <button className="button button-primary button-small" onClick={() => void saveName()} disabled={saving}><Save size={15} /> {saving ? "Saving…" : "Save profile"}</button>
      </section>
      <section className="panel settings-panel">
        <div className="panel-heading"><div><h2>Appearance</h2><p>Choose the look that feels right.</p></div><div className="settings-icon">{dark ? <Moon size={19} /> : <Sun size={19} />}</div></div>
        <div className="theme-row"><div><strong>{dark ? "Dark appearance" : "Light appearance"}</strong><span>Only affects this browser's interface.</span></div><button className={`toggle ${dark ? "on" : ""}`} onClick={toggleTheme} aria-label="Toggle theme"><i /></button></div>
      </section>
      <section className="panel settings-panel full-span">
        <div className="panel-heading"><div><h2>Data and backups</h2><p>Your habits and reflections are stored in this browser's IndexedDB.</p></div><div className="settings-icon"><HardDrive size={19} /></div></div>
        <div className="storage-callout"><HardDrive size={18} /><div><strong>Device storage</strong><span>{storage}</span></div></div>
        <div className="backup-actions">
          <div><strong>Export your data</strong><span>Download habits, completion history, reflections, and your local profile as JSON.</span></div><button className="button button-light button-small" onClick={() => void exportData()}><Download size={15} /> Export JSON</button>
          <div><strong>Import a backup</strong><span>Restore a backup created by this DayForge account. Existing records are merged, not silently erased.</span></div><label className="button button-light button-small upload-button"><Upload size={15} /> Choose backup<input type="file" accept="application/json,.json" onChange={importData} hidden /></label>
        </div>
        <div className="data-warning"><AlertTriangle size={18} /><p><strong>Important:</strong> Your records do not automatically sync across devices. Clearing browser data or changing devices may make them unavailable. Export backups regularly. Anyone with access to this browser profile may be able to access its stored data.</p></div>
      </section>
      <section className="panel settings-panel full-span danger-panel">
        <div className="panel-heading"><div><h2>Delete local DayForge data</h2><p>Remove this account's application records from this device.</p></div><div className="settings-icon danger-icon"><Trash2 size={19} /></div></div>
        <div className="danger-row"><p>This deletes local habits, completion logs, reflections, and the local display name. It does not delete your Supabase authentication account.</p><button className="button button-danger button-small" onClick={() => void deleteData()}><Trash2 size={15} /> Delete local data</button></div>
      </section>
    </div>
    {message && <div className="alert alert-success settings-message">{message}</div>}
  </div>;
}
