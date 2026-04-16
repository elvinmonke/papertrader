"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase, Trade } from "@/lib/supabase";
import { getDayStats, evaluatePerformance, detectWarnings } from "@/lib/analysis";
import Calendar from "@/components/Calendar";
import TradeForm from "@/components/TradeForm";
import WarningBanner from "@/components/WarningBanner";
import TradingViewWidget from "@/components/TradingViewWidget";
import { format } from "date-fns";
import {
  Plus,
  LogOut,
  TrendingUp,
  TrendingDown,
  Target,
  BarChart3,
  Pencil,
  Trash2,
} from "lucide-react";

export default function Dashboard() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(
    format(new Date(), "yyyy-MM-dd")
  );
  const [showForm, setShowForm] = useState(false);
  const [editTrade, setEditTrade] = useState<Trade | null>(null);
  const [chartSymbol, setChartSymbol] = useState("CME_MINI:ES1!");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login");
      } else {
        setUserId(data.user.id);
      }
    });
  }, [router]);

  const fetchTrades = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from("trades")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setTrades((data as Trade[]) ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  const dayStats = getDayStats(trades);
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todayTrades = trades.filter((t) => t.date === todayStr);
  const warnings = detectWarnings(trades, todayTrades);
  const evaluation = evaluatePerformance(trades);

  const selectedDayTrades = selectedDate
    ? trades.filter((t) => t.date === selectedDate)
    : [];
  const selectedDayPnl = selectedDayTrades
    .filter((t) => t.status === "closed")
    .reduce((s, t) => s + (t.pnl ?? 0), 0);

  const totalPnl = trades
    .filter((t) => t.status === "closed")
    .reduce((s, t) => s + (t.pnl ?? 0), 0);
  const totalTrades = trades.filter((t) => t.status === "closed").length;
  const winRate = totalTrades > 0
    ? (trades.filter((t) => (t.pnl ?? 0) > 0).length / totalTrades) * 100
    : 0;

  async function handleDelete(id: string) {
    await supabase.from("trades").delete().eq("id", id);
    fetchTrades();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-neutral-500 text-sm">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-neutral-100">
      {/* Header */}
      <header className="border-b border-neutral-800/50 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-sm font-semibold tracking-tight">PaperTrader</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setEditTrade(null); setShowForm(true); }}
            className="flex items-center gap-1.5 bg-white text-black px-3.5 py-1.5 rounded-lg text-xs font-medium hover:bg-neutral-200 transition-colors"
          >
            <Plus size={14} />
            Log Trade
          </button>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-md hover:bg-white/5 text-neutral-500 transition-colors"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-49px)]">
        {/* Left Panel — Calendar & Stats */}
        <div className="w-80 border-r border-neutral-800/50 p-5 overflow-y-auto shrink-0">
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2 mb-5">
            <div className="bg-neutral-900 rounded-lg p-2.5 border border-neutral-800/50">
              <div className="flex items-center gap-1 mb-1">
                {totalPnl >= 0 ? <TrendingUp size={10} className="text-emerald-500" /> : <TrendingDown size={10} className="text-red-500" />}
                <span className="text-[9px] text-neutral-500 uppercase">P&L</span>
              </div>
              <span className={`text-sm font-mono font-semibold ${totalPnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {totalPnl >= 0 ? "+" : ""}{totalPnl.toFixed(0)}
              </span>
            </div>
            <div className="bg-neutral-900 rounded-lg p-2.5 border border-neutral-800/50">
              <div className="flex items-center gap-1 mb-1">
                <Target size={10} className="text-neutral-500" />
                <span className="text-[9px] text-neutral-500 uppercase">Win%</span>
              </div>
              <span className="text-sm font-mono font-semibold text-neutral-200">
                {winRate.toFixed(0)}%
              </span>
            </div>
            <div className="bg-neutral-900 rounded-lg p-2.5 border border-neutral-800/50">
              <div className="flex items-center gap-1 mb-1">
                <BarChart3 size={10} className="text-neutral-500" />
                <span className="text-[9px] text-neutral-500 uppercase">Trades</span>
              </div>
              <span className="text-sm font-mono font-semibold text-neutral-200">
                {totalTrades}
              </span>
            </div>
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="mb-5">
              <WarningBanner warnings={warnings} />
            </div>
          )}

          {/* Calendar */}
          <Calendar
            dayStats={dayStats}
            onSelectDate={setSelectedDate}
            selectedDate={selectedDate}
          />

          {/* Evaluation */}
          {evaluation.score > 0 && (
            <div className="mt-5 bg-neutral-900 rounded-lg p-4 border border-neutral-800/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] text-neutral-500 uppercase tracking-wider">Performance</span>
                <div className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  evaluation.score >= 70 ? "bg-emerald-500/10 text-emerald-400" :
                  evaluation.score >= 50 ? "bg-amber-500/10 text-amber-400" :
                  "bg-red-500/10 text-red-400"
                }`}>
                  {evaluation.score}/100
                </div>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed mb-3">{evaluation.summary}</p>
              {evaluation.strengths.length > 0 && (
                <div className="mb-2">
                  {evaluation.strengths.map((s, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-[11px] text-emerald-400/80 mb-0.5">
                      <span className="shrink-0">+</span>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              )}
              {evaluation.weaknesses.length > 0 && (
                <div>
                  {evaluation.weaknesses.map((w, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-[11px] text-red-400/80 mb-0.5">
                      <span className="shrink-0">-</span>
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Center — Chart */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 relative">
            <TradingViewWidget symbol={chartSymbol} />
          </div>
        </div>

        {/* Right Panel — Day Trades */}
        <div className="w-80 border-l border-neutral-800/50 overflow-y-auto shrink-0">
          <div className="p-4 border-b border-neutral-800/50">
            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-500">
                {selectedDate ? format(new Date(selectedDate + "T12:00:00"), "MMM d, yyyy") : "Select a day"}
              </span>
              {selectedDayTrades.length > 0 && (
                <span className={`text-xs font-mono ${selectedDayPnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {selectedDayPnl >= 0 ? "+" : ""}{selectedDayPnl.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {selectedDayTrades.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-xs text-neutral-600">No trades on this day</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-800/50">
              {selectedDayTrades.map((trade) => (
                <div
                  key={trade.id}
                  className="p-3 hover:bg-white/[0.02] transition-colors cursor-pointer group"
                  onClick={() => setChartSymbol(trade.symbol.includes(":") ? trade.symbol : `NASDAQ:${trade.symbol}`)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-neutral-200">{trade.symbol}</span>
                      <span className={`text-[9px] uppercase font-medium px-1.5 py-0.5 rounded ${
                        trade.side === "long"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-red-500/10 text-red-500"
                      }`}>
                        {trade.side}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditTrade(trade); setShowForm(true); }}
                        className="p-1 rounded hover:bg-white/10 text-neutral-500"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(trade.id); }}
                        className="p-1 rounded hover:bg-red-500/10 text-neutral-500 hover:text-red-400"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-neutral-500 font-mono">
                    <span>{trade.quantity} @ {trade.entry_price}</span>
                    {trade.exit_price && <span>→ {trade.exit_price}</span>}
                    {trade.pnl !== null && (
                      <span className={trade.pnl >= 0 ? "text-emerald-400" : "text-red-400"}>
                        {trade.pnl >= 0 ? "+" : ""}{trade.pnl.toFixed(2)}
                      </span>
                    )}
                  </div>
                  {trade.emotion && (
                    <span className="text-[9px] text-neutral-600 mt-1 block">{trade.emotion}</span>
                  )}
                  {trade.notes && (
                    <p className="text-[10px] text-neutral-600 mt-1 line-clamp-2">{trade.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showForm && userId && (
        <TradeForm
          userId={userId}
          onClose={() => { setShowForm(false); setEditTrade(null); }}
          onSaved={fetchTrades}
          editTrade={editTrade}
        />
      )}
    </div>
  );
}
