"use client";

import { useState } from "react";
import { supabase, Trade } from "@/lib/supabase";
import { X } from "lucide-react";

type Props = {
  userId: string;
  onClose: () => void;
  onSaved: () => void;
  editTrade?: Trade | null;
};

const EMOTIONS = ["Confident", "Neutral", "Anxious", "FOMO", "Greedy", "Fearful", "Revenge"];

export default function TradeForm({ userId, onClose, onSaved, editTrade }: Props) {
  const [symbol, setSymbol] = useState(editTrade?.symbol ?? "");
  const [side, setSide] = useState<"long" | "short">(editTrade?.side ?? "long");
  const [entryPrice, setEntryPrice] = useState(editTrade?.entry_price?.toString() ?? "");
  const [exitPrice, setExitPrice] = useState(editTrade?.exit_price?.toString() ?? "");
  const [quantity, setQuantity] = useState(editTrade?.quantity?.toString() ?? "");
  const [notes, setNotes] = useState(editTrade?.notes ?? "");
  const [emotion, setEmotion] = useState(editTrade?.emotion ?? "Neutral");
  const [tags, setTags] = useState(editTrade?.tags?.join(", ") ?? "");
  const [date, setDate] = useState(editTrade?.date ?? new Date().toISOString().split("T")[0]);
  const [saving, setSaving] = useState(false);

  const calcPnl = () => {
    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const qty = parseFloat(quantity);
    if (isNaN(entry) || isNaN(exit) || isNaN(qty)) return null;
    return side === "long" ? (exit - entry) * qty : (entry - exit) * qty;
  };

  const pnl = calcPnl();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const tradeData = {
      user_id: userId,
      symbol: symbol.toUpperCase(),
      side,
      entry_price: parseFloat(entryPrice),
      exit_price: exitPrice ? parseFloat(exitPrice) : null,
      quantity: parseFloat(quantity),
      pnl: exitPrice ? calcPnl() : null,
      notes,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      emotion,
      date,
      status: exitPrice ? "closed" : ("open" as const),
    };

    if (editTrade) {
      await supabase.from("trades").update(tradeData).eq("id", editTrade.id);
    } else {
      await supabase.from("trades").insert(tradeData);
    }

    setSaving(false);
    onSaved();
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-neutral-900 border border-neutral-800 rounded-xl w-full max-w-lg p-6 relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-500 hover:text-neutral-300 transition-colors"
        >
          <X size={18} />
        </button>

        <h2 className="text-lg font-semibold text-neutral-100 mb-5">
          {editTrade ? "Edit Trade" : "Log Trade"}
        </h2>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Symbol</label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="AAPL"
              required
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500"
            />
          </div>
          <div>
            <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-neutral-500"
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Side</label>
          <div className="flex gap-2">
            {(["long", "short"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSide(s)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  side === s
                    ? s === "long"
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "bg-red-500/20 text-red-400 border border-red-500/30"
                    : "bg-neutral-800 text-neutral-400 border border-neutral-700 hover:border-neutral-600"
                }`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Entry</label>
            <input
              type="number"
              step="any"
              value={entryPrice}
              onChange={(e) => setEntryPrice(e.target.value)}
              required
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-neutral-500"
            />
          </div>
          <div>
            <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Exit</label>
            <input
              type="number"
              step="any"
              value={exitPrice}
              onChange={(e) => setExitPrice(e.target.value)}
              placeholder="Open"
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500"
            />
          </div>
          <div>
            <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Qty</label>
            <input
              type="number"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-neutral-500"
            />
          </div>
        </div>

        {pnl !== null && (
          <div className={`text-center py-2 mb-3 rounded-lg text-sm font-mono ${
            pnl > 0 ? "bg-emerald-500/10 text-emerald-400" : pnl < 0 ? "bg-red-500/10 text-red-400" : "bg-neutral-800 text-neutral-400"
          }`}>
            P&L: {pnl > 0 ? "+" : ""}{pnl.toFixed(2)}
          </div>
        )}

        <div className="mb-3">
          <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Emotion</label>
          <div className="flex flex-wrap gap-1.5">
            {EMOTIONS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmotion(e)}
                className={`px-2.5 py-1 rounded-md text-xs transition-all ${
                  emotion === e
                    ? "bg-white/10 text-neutral-100 border border-white/20"
                    : "bg-neutral-800 text-neutral-500 border border-neutral-700 hover:border-neutral-600"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Tags</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="breakout, earnings, scalp"
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500"
          />
        </div>

        <div className="mb-5">
          <label className="text-[11px] text-neutral-500 uppercase tracking-wider mb-1 block">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="What was your thesis? What did you learn?"
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-neutral-500 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-white text-black font-medium py-2.5 rounded-lg text-sm hover:bg-neutral-200 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : editTrade ? "Update Trade" : "Log Trade"}
        </button>
      </form>
    </div>
  );
}
