import type { ReactNode } from "react";

export default function StatCard({
  label, value, helper, icon, tone = "indigo"
}: {
  label: string; value: string | number; helper: string; icon: ReactNode; tone?: "indigo" | "green" | "orange" | "violet";
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-helper">{helper}</div>
    </div>
  );
}
