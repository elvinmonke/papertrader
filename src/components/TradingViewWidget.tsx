"use client";

import { useMemo } from "react";

export default function TradingViewWidget({ symbol = "CME_MINI:ES1!" }: { symbol?: string }) {
  const src = useMemo(
    () =>
      `https://www.tradingview.com/widgetembed/?frameElementId=tv_embed&symbol=${encodeURIComponent(symbol)}&interval=D&hidesidetoolbar=0&symboledit=1&saveimage=0&toolbarbg=0a0a0a&theme=dark&style=1&timezone=Etc%2FUTC&locale=en&utm_source=localhost`,
    [symbol]
  );

  return (
    <iframe
      key={symbol}
      src={src}
      className="w-full h-full border-0"
      allowFullScreen
    />
  );
}
