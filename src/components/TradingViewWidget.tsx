"use client";

import { useEffect, useRef } from "react";

export default function TradingViewWidget({ symbol = "CME_MINI:ES1!" }: { symbol?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;
    script.onload = () => {
      if (!(window as any).TradingView || !containerRef.current) return;
      new (window as any).TradingView.widget({
        autosize: true,
        symbol,
        interval: "D",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        toolbar_bg: "#0a0a0a",
        backgroundColor: "#0a0a0a",
        gridColor: "#1e1e1e",
        enable_publishing: false,
        allow_symbol_change: true,
        container_id: "tradingview_chart",
        hide_side_toolbar: false,
        studies: [],
      });
    };
    containerRef.current.appendChild(script);
  }, [symbol]);

  return (
    <div className="h-full w-full" ref={containerRef}>
      <div id="tradingview_chart" className="h-full w-full" />
    </div>
  );
}
