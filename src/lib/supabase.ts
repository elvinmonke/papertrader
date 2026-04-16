import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Trade = {
  id: string;
  user_id: string;
  symbol: string;
  side: "long" | "short";
  entry_price: number;
  exit_price: number | null;
  quantity: number;
  pnl: number | null;
  notes: string;
  tags: string[];
  emotion: string;
  date: string;
  created_at: string;
  status: "open" | "closed";
};

export type DayStats = {
  date: string;
  trades: number;
  pnl: number;
  wins: number;
  losses: number;
};
