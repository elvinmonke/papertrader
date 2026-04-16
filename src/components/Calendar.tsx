"use client";

import { useState, useMemo } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  isSameDay,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayStats } from "@/lib/supabase";

type Props = {
  dayStats: DayStats[];
  onSelectDate: (date: string) => void;
  selectedDate: string | null;
};

export default function Calendar({ dayStats, onSelectDate, selectedDate }: Props) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const statsMap = useMemo(() => {
    const m: Record<string, DayStats> = {};
    dayStats.forEach((s) => (m[s.date] = s));
    return m;
  }, [dayStats]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-1.5 rounded-md hover:bg-white/5 text-neutral-400 transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-medium text-neutral-200 tracking-wide">
          {format(currentMonth, "MMMM yyyy")}
        </span>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-1.5 rounded-md hover:bg-white/5 text-neutral-400 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <div key={d} className="text-center text-[10px] text-neutral-500 font-medium py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const stats = statsMap[dateStr];
          const inMonth = isSameMonth(day, currentMonth);
          const today = isToday(day);
          const selected = selectedDate === dateStr;

          let bgClass = "";
          if (stats) {
            if (stats.pnl > 0) bgClass = "bg-emerald-500/15 hover:bg-emerald-500/25";
            else if (stats.pnl < 0) bgClass = "bg-red-500/15 hover:bg-red-500/25";
            else bgClass = "bg-neutral-500/10 hover:bg-neutral-500/20";
          } else {
            bgClass = "hover:bg-white/5";
          }

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={`
                relative p-1 rounded-md text-center transition-all min-h-[52px] flex flex-col items-center justify-start
                ${bgClass}
                ${!inMonth ? "opacity-25" : ""}
                ${selected ? "ring-1 ring-white/30" : ""}
              `}
            >
              <span
                className={`text-[11px] leading-none ${
                  today
                    ? "bg-white text-black rounded-full w-5 h-5 flex items-center justify-center font-semibold"
                    : "text-neutral-400"
                }`}
              >
                {format(day, "d")}
              </span>
              {stats && (
                <span
                  className={`text-[9px] font-mono mt-1 ${
                    stats.pnl > 0 ? "text-emerald-400" : stats.pnl < 0 ? "text-red-400" : "text-neutral-500"
                  }`}
                >
                  {stats.pnl > 0 ? "+" : ""}
                  {stats.pnl.toFixed(0)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
