"use client";

import { useEffect, useRef, useId } from "react";

declare global {
  interface Window {
    TradingView: any;
    _tvScriptLoaded?: boolean;
  }
}

function loadTVScript(): Promise<void> {
  if (window._tvScriptLoaded && window.TradingView) return Promise.resolve();
  if (window._tvScriptLoaded) {
    return new Promise((resolve) => {
      const check = setInterval(() => {
        if (window.TradingView) { clearInterval(check); resolve(); }
      }, 50);
    });
  }
  window._tvScriptLoaded = true;
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;
    script.onload = () => resolve();
    document.head.appendChild(script);
  });
}

export default function TradingViewWidget({ symbol = "CME_MINI:ES1!" }: { symbol?: string }) {
  const containerId = useRef(`tv_chart_${Math.random().toString(36).slice(2)}`);
  const widgetRef = useRef<any>(null);

  useEffect(() => {
    let cancelled = false;

    loadTVScript().then(() => {
      if (cancelled || !window.TradingView) return;

      // Clean up previous widget
      if (widgetRef.current) {
        try { widgetRef.current.remove(); } catch {}
        widgetRef.current = null;
      }

      const el = document.getElementById(containerId.current);
      if (el) el.innerHTML = "";

      widgetRef.current = new window.TradingView.widget({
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
        container_id: containerId.current,
        hide_side_toolbar: false,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [symbol]);

  return <div id={containerId.current} className="h-full w-full" />;
}
