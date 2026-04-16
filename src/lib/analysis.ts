import { Trade, DayStats } from "./supabase";

export type Warning = {
  type: "revenge" | "overtrading" | "tilt" | "streak";
  severity: "low" | "medium" | "high";
  message: string;
};

export type Evaluation = {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  warnings: Warning[];
};

export function getDayStats(trades: Trade[]): DayStats[] {
  const byDate: Record<string, Trade[]> = {};
  for (const t of trades) {
    const d = t.date;
    if (!byDate[d]) byDate[d] = [];
    byDate[d].push(t);
  }

  return Object.entries(byDate).map(([date, dayTrades]) => {
    const closed = dayTrades.filter((t) => t.status === "closed" && t.pnl !== null);
    return {
      date,
      trades: dayTrades.length,
      pnl: closed.reduce((sum, t) => sum + (t.pnl ?? 0), 0),
      wins: closed.filter((t) => (t.pnl ?? 0) > 0).length,
      losses: closed.filter((t) => (t.pnl ?? 0) < 0).length,
    };
  });
}

export function detectWarnings(trades: Trade[], todayTrades: Trade[]): Warning[] {
  const warnings: Warning[] = [];
  const closed = todayTrades.filter((t) => t.status === "closed" && t.pnl !== null);

  // Revenge trading: 3+ losing trades in quick succession
  const recentLosses: Trade[] = [];
  const sortedClosed = [...closed].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  for (let i = 0; i < sortedClosed.length; i++) {
    if ((sortedClosed[i].pnl ?? 0) < 0) {
      recentLosses.push(sortedClosed[i]);
    } else {
      recentLosses.length = 0;
    }

    if (recentLosses.length >= 3) {
      warnings.push({
        type: "revenge",
        severity: "high",
        message: `You have ${recentLosses.length} consecutive losses today. Stop trading and reassess. This pattern suggests revenge trading.`,
      });
      break;
    }
  }

  // Overtrading: more than 10 trades in a day
  if (todayTrades.length > 10) {
    warnings.push({
      type: "overtrading",
      severity: "medium",
      message: `${todayTrades.length} trades today is excessive. Quality over quantity — fewer, higher-conviction trades tend to perform better.`,
    });
  } else if (todayTrades.length > 6) {
    warnings.push({
      type: "overtrading",
      severity: "low",
      message: `${todayTrades.length} trades so far today. Watch your frequency.`,
    });
  }

  // Tilt detection: increasing position sizes after losses
  if (sortedClosed.length >= 2) {
    const last = sortedClosed[sortedClosed.length - 1];
    const prev = sortedClosed[sortedClosed.length - 2];
    if (
      (prev.pnl ?? 0) < 0 &&
      last.quantity > prev.quantity * 1.5
    ) {
      warnings.push({
        type: "tilt",
        severity: "high",
        message: `Position size increased significantly after a loss. This is a sign of emotional trading.`,
      });
    }
  }

  // Losing streak across days
  const allDays = getDayStats(trades);
  const recentDays = allDays
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const consecutiveLossDays = recentDays.filter((d) => d.pnl < 0).length;

  if (consecutiveLossDays >= 3) {
    warnings.push({
      type: "streak",
      severity: "medium",
      message: `${consecutiveLossDays} of your last 5 trading days were red. Consider reducing size or taking a break.`,
    });
  }

  return warnings;
}

export function evaluatePerformance(trades: Trade[]): Evaluation {
  const closed = trades.filter((t) => t.status === "closed" && t.pnl !== null);
  if (closed.length === 0) {
    return {
      score: 0,
      summary: "No closed trades yet. Start trading to get your evaluation.",
      strengths: [],
      weaknesses: [],
      warnings: [],
    };
  }

  const totalPnl = closed.reduce((s, t) => s + (t.pnl ?? 0), 0);
  const wins = closed.filter((t) => (t.pnl ?? 0) > 0);
  const losses = closed.filter((t) => (t.pnl ?? 0) < 0);
  const winRate = wins.length / closed.length;
  const avgWin = wins.length > 0 ? wins.reduce((s, t) => s + (t.pnl ?? 0), 0) / wins.length : 0;
  const avgLoss = losses.length > 0 ? Math.abs(losses.reduce((s, t) => s + (t.pnl ?? 0), 0) / losses.length) : 0;
  const rr = avgLoss > 0 ? avgWin / avgLoss : avgWin > 0 ? 10 : 0;
  const profitFactor = avgLoss > 0 ? (wins.reduce((s, t) => s + (t.pnl ?? 0), 0)) / Math.abs(losses.reduce((s, t) => s + (t.pnl ?? 0), 0)) : 10;

  const strengths: string[] = [];
  const weaknesses: string[] = [];

  if (winRate > 0.55) strengths.push(`Strong win rate of ${(winRate * 100).toFixed(0)}%`);
  else if (winRate < 0.4) weaknesses.push(`Low win rate of ${(winRate * 100).toFixed(0)}% — review your entry criteria`);

  if (rr > 2) strengths.push(`Excellent risk/reward ratio of ${rr.toFixed(1)}:1`);
  else if (rr < 1) weaknesses.push(`Poor risk/reward of ${rr.toFixed(1)}:1 — let winners run, cut losers faster`);

  if (profitFactor > 1.5) strengths.push(`Profit factor of ${profitFactor.toFixed(2)} shows consistent edge`);
  else if (profitFactor < 1) weaknesses.push(`Profit factor below 1.0 — you're losing money overall`);

  const withNotes = closed.filter((t) => t.notes && t.notes.trim().length > 10);
  if (withNotes.length / closed.length > 0.7) strengths.push("Good journaling discipline — most trades have notes");
  else weaknesses.push("Journal more — only " + ((withNotes.length / closed.length) * 100).toFixed(0) + "% of trades have meaningful notes");

  // Score: 0-100
  let score = 50;
  score += totalPnl > 0 ? 10 : -10;
  score += (winRate - 0.5) * 40;
  score += Math.min(rr, 3) * 5;
  score += Math.min(profitFactor, 2) * 5;
  score = Math.max(0, Math.min(100, Math.round(score)));

  const summary =
    score >= 70
      ? "Strong performance. Keep following your rules and maintaining discipline."
      : score >= 50
        ? "Decent performance with room for improvement. Focus on your weaknesses."
        : "Below average. Review your strategy and consider paper trading smaller until consistency improves.";

  return { score, summary, strengths, weaknesses, warnings: detectWarnings(trades, closed) };
}
