"use client";

import { Warning } from "@/lib/analysis";
import { AlertTriangle, ShieldAlert, TrendingDown } from "lucide-react";

const icons = {
  revenge: ShieldAlert,
  overtrading: TrendingDown,
  tilt: AlertTriangle,
  streak: TrendingDown,
};

const colors = {
  high: "border-red-500/30 bg-red-500/5 text-red-400",
  medium: "border-amber-500/30 bg-amber-500/5 text-amber-400",
  low: "border-neutral-500/30 bg-neutral-500/5 text-neutral-400",
};

export default function WarningBanner({ warnings }: { warnings: Warning[] }) {
  if (warnings.length === 0) return null;

  return (
    <div className="space-y-2">
      {warnings.map((w, i) => {
        const Icon = icons[w.type];
        return (
          <div
            key={i}
            className={`flex items-start gap-3 p-3 rounded-lg border ${colors[w.severity]}`}
          >
            <Icon size={16} className="mt-0.5 shrink-0" />
            <p className="text-xs leading-relaxed">{w.message}</p>
          </div>
        );
      })}
    </div>
  );
}
