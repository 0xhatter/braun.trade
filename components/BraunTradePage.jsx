"use client";

import { useEffect, useRef, useState } from "react";
import { BraunScrew } from "./BraunHardware";
import styles from "./BraunTradePage.module.css";

const ASSETS = [
  {
    symbol: "BTC",
    pair: "BTC-USD",
    ticker: "BTC-USD-PERP",
    price: 70078.0,
    delta: 114.0,
    deltaPct: 0.16,
    orb: "#f24845",
    chip: "#f7931a",
    entryPrice: 124500,
    thesisStyle: "DAY TRADING",
    thesisStrategy: "Q-XTREND",
    thesisWinRate: 52,
    thesisSharpe: 1.1,
  },
  {
    symbol: "AVAX",
    pair: "AVAX-USD",
    ticker: "AVAX-USD-PERP",
    price: 54.42,
    delta: 0.91,
    deltaPct: 1.7,
    orb: "#e84142",
    chip: "#e84142",
    entryPrice: 51.8,
    thesisStyle: "ROTATION",
    thesisStrategy: "BREAK-LATCH",
    thesisWinRate: 59,
    thesisSharpe: 1.4,
  },
  {
    symbol: "ETH",
    pair: "ETH-USD",
    ticker: "ETH-USD-PERP",
    price: 3842.2,
    delta: 16.1,
    deltaPct: 0.42,
    orb: "#627eea",
    chip: "#627eea",
    entryPrice: 3725,
    thesisStyle: "SWING",
    thesisStrategy: "Q-XTREND",
    thesisWinRate: 57,
    thesisSharpe: 1.3,
  },
  {
    symbol: "SOL",
    pair: "SOL-USD",
    ticker: "SOL-USD-PERP",
    price: 182.47,
    delta: -0.44,
    deltaPct: -0.24,
    orb: "#14f195",
    chip: "#14f195",
    entryPrice: 178.2,
    thesisStyle: "MOMENTUM",
    thesisStrategy: "VECTOR-9",
    thesisWinRate: 61,
    thesisSharpe: 1.2,
  },
  {
    symbol: "LINK",
    pair: "LINK-USD",
    ticker: "LINK-USD-PERP",
    price: 23.18,
    delta: 0.09,
    deltaPct: 0.37,
    orb: "#2a5ada",
    chip: "#2a5ada",
    entryPrice: 22.74,
    thesisStyle: "TREND",
    thesisStrategy: "GRID-LOCK",
    thesisWinRate: 63,
    thesisSharpe: 1.5,
  },
  {
    symbol: "OP",
    pair: "OP-USD",
    ticker: "OP-USD-PERP",
    price: 4.71,
    delta: -0.01,
    deltaPct: -0.19,
    orb: "#ff0420",
    chip: "#ff0420",
    entryPrice: 4.58,
    thesisStyle: "SCALP",
    thesisStrategy: "BETA-SNAP",
    thesisWinRate: 54,
    thesisSharpe: 1.06,
  },
];

const TIMEFRAMES = ["1M", "5M", "15M", "1H", "4H", "1D"];

const EXECUTION_LAYERS = [
  {
    key: "hyperliquid",
    label: "Hyperliquid",
    viewBox: "0 0 30 22",
    content: (
      <path d="M30 10.862C30 20.674 23.93 23.822 20.732 21.019C18.1 18.733 17.317 13.902 13.357 13.406C8.332 12.781 7.897 19.401 4.59 19.401C0.74 19.401 0 13.859 0 11.013C0 8.101 0.827 4.133 4.112 4.133C7.941 4.133 8.158 9.805 12.944 9.503C17.709 9.18 17.796 3.271 20.885 0.748C23.582 -1.431 30 0.92 30 10.862Z" />
    ),
  },
  {
    key: "ostium",
    label: "Ostium",
    viewBox: "0 0 18 18",
    content: (
      <>
        <path d="M2.5 14.415L2.512 15.5H8.457V2.5H2.512L2.5 3.585C5.19 3.585 7.372 5.767 7.372 8.457V9.543C7.372 12.233 5.19 14.415 2.5 14.415Z" />
        <path d="M2.5 9C2.5 10.674 3.135 12.198 4.163 13.341C4.324 13.26 4.486 13.168 4.636 13.064C3.655 12.002 3.043 10.57 3.043 9C3.043 7.43 3.655 5.998 4.647 4.936C4.497 4.832 4.336 4.74 4.163 4.659C3.135 5.814 2.5 7.338 2.5 9Z" />
        <path d="M15.5 14.415L15.489 15.5H9.543V2.5H15.489L15.5 3.585C12.81 3.585 10.628 5.767 10.628 8.457V9.543C10.628 12.233 12.81 14.415 15.5 14.415Z" />
        <path d="M15.5 9C15.5 10.674 14.865 12.198 13.838 13.341C13.676 13.26 13.514 13.168 13.364 13.064C14.357 12.002 14.969 10.57 14.969 9C14.969 7.43 14.357 5.998 13.364 4.936C13.514 4.832 13.676 4.74 13.849 4.659C14.865 5.814 15.5 7.338 15.5 9Z" />
      </>
    ),
  },
  {
    key: "lighter",
    label: "Lighter",
    viewBox: "0 0 19 19",
    content: <path d="M8.774 15.115L4 19V4.094L8.774 0V15.115ZM15 15.124L10.226 19V13.186L15 9.104V15.124Z" />,
  },
  {
    key: "drift",
    label: "Drift",
    viewBox: "0 0 203 220",
    content: (
      <>
        <path d="M48.473 48.508C62.523 45.717 70.465 66.877 72.943 77.471C79.184 104.151 78.718 135.065 66.234 159.927C64 164.376 59.172 170.012 54.197 171.223C39.786 174.31 32.163 154.235 29.43 143.697C28.475 139.682 27.725 136.938 27.362 132.837C20.88 152.166 9.191 151.701 2.914 132.513C0.891 126.33 0.08 119.85 0.016 113.344C-0.12 99.572 0.368 83.032 11.632 73.44L16.049 72.667C16.637 72.872 17.22 73.097 17.794 73.341C23.398 75.737 25.261 81.634 27.414 86.963C28.335 75.007 35.119 51.926 48.473 48.508Z" />
        <path d="M139.179 198.701C127.613 202.448 99.907 210.674 93.242 194.438C91.416 189.992 94.309 182.509 96.491 178.449C110.209 155.706 136.878 140.218 161.429 131.677C170.905 128.38 187.042 125.742 196.384 130.122C204.841 134.087 203.925 145.29 199.971 152.162C196.165 158.777 186.226 171.396 179.478 174.77C196.108 172.869 205.993 177.523 193.263 194.356C186.139 203.775 173.01 211.465 162.259 215.766C158.532 217.166 152.963 218.577 149.676 220H139.313C137.112 218.641 134.998 217.556 133.745 215.185C130.722 209.465 135.448 202.982 139.109 198.779L139.179 198.701Z" />
        <path d="M139.602 0H148.861C150.993 1.014 157.603 2.17 160.609 3.274C171.903 7.42 184.132 15.067 192.1 24.146C194.515 26.989 199.765 34.619 199.099 38.491C197.619 47.091 185.994 45.874 180.471 45.227C188.464 51.73 197.228 61.47 201.343 70.987C204.563 78.434 203.424 87.298 194.943 90.187C181.163 94.88 162.182 89.335 149.485 83.516C128.121 73.725 103.912 58.271 94.142 36.033C92.758 32.649 91.869 27.572 93.636 24.163C101.069 9.83 128.502 16.784 139.315 21.716C136.335 17.729 131.415 11.259 133.059 5.958C134.109 2.573 136.678 1.497 139.602 0Z" />
      </>
    ),
  },
];

const RISK_PRESETS = {
  Narrow: { tp: "+2.4%", sl: "-1.1%", winRate: 76, riskBars: 3, size: 18, leverage: 6 },
  Normal: { tp: "+4.0%", sl: "-2.0%", winRate: 80, riskBars: 4, size: 25, leverage: 10 },
  Wide: { tp: "+6.8%", sl: "-3.5%", winRate: 67, riskBars: 6, size: 34, leverage: 14 },
};

const RECOMMENDED_TRADE = {
  entryPrice: "$124,500.00",
  positionSize: "0.25 BTC",
};

const MATRIX_ROWS = [
  [
    { key: "avax", label: "AVAX", dot: "#e84142", asset: "AVAX" },
    { key: "eth", label: "ETH", dot: "#627eea", asset: "ETH" },
    { key: "pause", glyph: "❚❚", action: "togglePause" },
    { key: "plus", glyph: "＋", action: "increaseSize" },
    { key: "close", glyph: "×", action: "resetStream" },
    { key: "down", glyph: "↓", action: "setShort" },
  ],
  [
    { key: "scan", glyph: "⌕", action: "refreshSignal" },
    { key: "frame", glyph: "▣", action: "toggleGrid" },
    { key: "rotateLeft", glyph: "↺", action: "decreaseSize" },
    { key: "rotateRight", glyph: "↻", action: "increaseSize" },
    { key: "menu", glyph: "☰", action: "cycleExecution" },
    { key: "bars", glyph: "Ⅲ", action: "cycleTimeframe" },
  ],
  [
    { key: "left", glyph: "←", action: "assetPrev" },
    { key: "node", glyph: "◌", action: "focusRisk" },
    { key: "audio", glyph: "⌘", action: "toggleSound" },
    { key: "square", glyph: "▢", action: "toggleOverview" },
    { key: "check", glyph: "✓", action: "applySetup" },
    { key: "home", glyph: "⌂", action: "resetAll" },
  ],
  [
    { key: "right", glyph: "→", action: "assetNext" },
    { key: "hex", glyph: "⌬", action: "cycleExecution" },
    { key: "grid", glyph: "⌨", action: "toggleGrid" },
    { key: "switch", glyph: "⇅", action: "toggleDirection" },
    { key: "route", glyph: "⇢", action: "cycleRiskMode" },
    { key: "split", glyph: "◫", action: "cycleExecutionBack" },
  ],
  [
    { key: "add", glyph: "╋", action: "increaseLeverage" },
    { key: "wave", glyph: "∿", action: "togglePause" },
    { key: "closeBox", glyph: "⌧", action: "resetControls" },
    { key: "plusAlt", glyph: "＋", action: "increaseLeverage", tone: "success" },
    { key: "target", glyph: "◎", action: "focusNarrow" },
    { key: "play", glyph: "▶", action: "play" },
  ],
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatUsd(value, decimals = 2) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function BraunLogo() {
  return (
    <svg className={styles.logo} viewBox="0 0 285 273" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M125.947 0.006H193.243L193.886 0.011C195.521 0.036 198.054 0.143 200.571 0.318C203.444 0.517 206.313 0.804 207.802 1.155C257.391 12.844 285.83 54.617 283.95 95.392C283.01 115.781 274.489 135.917 257.248 151.908C240.021 167.886 214.097 179.718 178.351 183.544L131.286 264.028C129.762 267.027 126.797 269.42 123.43 270.798C120.061 272.177 116.268 272.55 113.078 271.479C109.786 270.792 106.701 268.557 104.49 265.668C102.279 262.778 100.928 259.214 101.126 255.856V183.494L8.953 136.888C5.793 135.533 3.184 132.617 1.614 129.234C0.046 125.851 -0.496 121.978 0.51 118.69C1.095 115.301 3.326 112.086 6.254 109.774C9.184 107.461 12.833 106.035 16.268 106.255H101.126V24.828L101.12 24.281C101.139 18.598 103.75 11.92 108.395 7.275C113.19 2.48 120.151 -0.148 125.947 0.006Z"
        fill="#B1B1B1"
      />
    </svg>
  );
}

function MatrixButton({ item, active, onClick }) {
  const className = [styles.matrixButton, active ? styles.matrixButtonActive : "", item.tone ? styles.matrixToneSuccess : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={className} onClick={onClick} aria-pressed={active} aria-label={item.label ?? item.key}>
      {item.dot ? <span className={styles.matrixDot} style={{ backgroundColor: item.dot }} aria-hidden="true" /> : null}
      <span className={styles.matrixGlyph}>{item.glyph}</span>
      {item.label ? (
        <span className={styles.matrixLabel} style={{ color: item.dot }}>
          {item.label}
        </span>
      ) : null}
    </button>
  );
}

function LiveChart({ asset, timeframe, side, paused, signalSeed, showGrid }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    let frameId = 0;
    let disposed = false;
    const volatilityMap = { "1M": 1.4, "5M": 1.1, "15M": 0.8, "1H": 0.55, "4H": 0.35, "1D": 0.24 };
    const volatility = volatilityMap[timeframe] ?? 0.8;
    const basePrice = asset.price > 1000 ? asset.price / 223 : asset.price * 5.8;
    const candles = [];
    let lastClose = basePrice;

    for (let index = 0; index < 40; index += 1) {
      const open = lastClose;
      const close = open + (Math.sin(index * 0.45 + signalSeed) + (Math.random() - 0.5)) * volatility;
      const high = Math.max(open, close) + Math.random() * volatility * 0.8;
      const low = Math.min(open, close) - Math.random() * volatility * 0.8;
      candles.push({ open, close, high, low });
      lastClose = close;
    }

    const resizeCanvas = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      canvas.width = width;
      canvas.height = height;
    };

    const drawFrame = () => {
      if (disposed) return;

      resizeCanvas();
      const width = canvas.width;
      const height = canvas.height;
      const chartLeft = 20;
      const chartTop = 20;
      const chartWidth = width * 0.68;
      const orderBookX = chartLeft + chartWidth + 22;
      const plotHeight = height - 42;
      const candleWidth = (chartWidth - 40) / candles.length;
      const prices = candles.flatMap((candle) => [candle.high, candle.low]);
      const maxPrice = Math.max(...prices) + volatility * 1.4;
      const minPrice = Math.min(...prices) - volatility * 1.4;
      const priceRange = Math.max(maxPrice - minPrice, volatility * 8);
      const accentUp = "#00f0b5";
      const accentDown = "#ff4757";
      const activeAccent = side === "SHORT" ? accentDown : accentUp;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#0a0b0d";
      context.fillRect(0, 0, width, height);

      if (showGrid) {
        context.strokeStyle = "#1a1b1e";
        context.lineWidth = 1;
        for (let index = 0; index < 8; index += 1) {
          const x = chartLeft + (chartWidth / 8) * index;
          context.beginPath();
          context.moveTo(x, chartTop);
          context.lineTo(x, chartTop + plotHeight);
          context.stroke();
        }
        for (let index = 0; index < 7; index += 1) {
          const y = chartTop + (plotHeight / 6) * index;
          context.beginPath();
          context.moveTo(chartLeft, y);
          context.lineTo(chartLeft + chartWidth, y);
          context.stroke();
        }
      }

      if (!paused) {
        const open = candles[candles.length - 1].close;
        const close = open + (Math.random() - 0.5) * volatility * 2.3;
        const high = Math.max(open, close) + Math.random() * volatility * 0.9;
        const low = Math.min(open, close) - Math.random() * volatility * 0.9;
        candles.push({ open, close, high, low });
        candles.shift();
      }

      candles.forEach((candle, index) => {
        const x = chartLeft + 20 + index * candleWidth;
        const isUp = candle.close >= candle.open;
        const color = isUp ? accentUp : accentDown;
        const yOpen = chartTop + plotHeight - ((candle.open - minPrice) / priceRange) * (plotHeight - 32) - 16;
        const yClose = chartTop + plotHeight - ((candle.close - minPrice) / priceRange) * (plotHeight - 32) - 16;
        const yHigh = chartTop + plotHeight - ((candle.high - minPrice) / priceRange) * (plotHeight - 32) - 16;
        const yLow = chartTop + plotHeight - ((candle.low - minPrice) / priceRange) * (plotHeight - 32) - 16;

        context.strokeStyle = color;
        context.fillStyle = color;
        context.shadowBlur = 4;
        context.shadowColor = color;

        context.beginPath();
        context.moveTo(x + candleWidth / 2, yHigh);
        context.lineTo(x + candleWidth / 2, yLow);
        context.stroke();

        context.fillRect(x + 2, Math.min(yOpen, yClose), Math.max(2, candleWidth - 4), Math.max(2, Math.abs(yClose - yOpen)));
      });

      context.shadowBlur = 0;
      context.fillStyle = activeAccent;
      context.font = "700 13px Courier New";
      context.fillText(asset.ticker, chartLeft + 6, 16);

      context.fillStyle = "#8b9299";
      context.font = "12px Courier New";
      context.fillText(`TF ${timeframe}`, chartLeft + chartWidth - 46, 16);

      context.strokeStyle = "#333";
      context.setLineDash([4, 4]);
      const cursorX = chartLeft + 18 + ((Math.sin(Date.now() * 0.0015) * 0.5 + 0.5) * (chartWidth - 36));
      context.beginPath();
      context.moveTo(cursorX, chartTop);
      context.lineTo(cursorX, chartTop + plotHeight);
      context.stroke();
      context.setLineDash([]);

      context.font = "14px Courier New";
      context.textAlign = "left";

      context.fillStyle = accentDown;
      for (let index = 0; index < 6; index += 1) {
        const price = (basePrice + volatility * (3 + index * 0.85)).toFixed(2);
        const amount = `${(Math.random() * 9 + 1).toFixed(1)}.`;
        context.fillText(`${price} ${amount}`, orderBookX, 52 + index * 30);
        context.globalAlpha = 0.1;
        context.fillRect(orderBookX, 40 + index * 30, 54 + Math.random() * 48, 16);
        context.globalAlpha = 1;
      }

      context.fillStyle = "#e2e8f0";
      context.font = "700 19px Courier New";
      context.fillText(basePrice.toFixed(2), orderBookX, chartTop + plotHeight / 2 + 8);

      context.fillStyle = accentUp;
      context.font = "14px Courier New";
      for (let index = 0; index < 6; index += 1) {
        const price = (basePrice - volatility * (0.9 + index * 0.85)).toFixed(2);
        const amount = `${(Math.random() * 9 + 1).toFixed(1)}.`;
        context.fillText(`${price} ${amount}`, orderBookX, chartTop + plotHeight / 2 + 42 + index * 30);
        context.globalAlpha = 0.1;
        context.fillRect(orderBookX, chartTop + plotHeight / 2 + 30 + index * 30, 54 + Math.random() * 48, 16);
        context.globalAlpha = 1;
      }

      frameId = window.requestAnimationFrame(drawFrame);
    };

    drawFrame();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      disposed = true;
      window.removeEventListener("resize", resizeCanvas);
      window.cancelAnimationFrame(frameId);
    };
  }, [asset, timeframe, side, paused, signalSeed, showGrid]);

  return <canvas ref={canvasRef} className={styles.chartCanvas} aria-label={`${asset.ticker} ${timeframe} chart`} />;
}

function HeaderActionButton({ children, onClick }) {
  return (
    <button type="button" className={styles.headerActionButton} onClick={onClick}>
      <span className={styles.headerActionButtonLabel}>{children}</span>
    </button>
  );
}

export default function BraunTradePage() {
  const [selectedAssetIndex, setSelectedAssetIndex] = useState(0);
  const [selectedTimeframe, setSelectedTimeframe] = useState("15M");
  const [selectedExecutionLayer, setSelectedExecutionLayer] = useState(0);
  const [positionPercent, setPositionPercent] = useState(25);
  const [leverage, setLeverage] = useState(10);
  const [isShort, setIsShort] = useState(false);
  const [riskMode, setRiskMode] = useState("Normal");
  const [streamPaused, setStreamPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [signalSeed, setSignalSeed] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [overviewExpanded, setOverviewExpanded] = useState(true);
  const [focusRisk, setFocusRisk] = useState(false);
  const positionDragRef = useRef(null);
  const leverageTrackRef = useRef(null);
  const leverageDraggingRef = useRef(false);

  const asset = ASSETS[selectedAssetIndex];
  const side = isShort ? "SHORT" : "LONG";
  const preset = RISK_PRESETS[riskMode];
  const allocationValue = (asset.entryPrice * positionPercent) / 100;
  const placeLabel = `PLACE ${side}`;
  const priceDecimals = asset.price > 1000 ? 1 : 2;
  const deltaColor = asset.delta >= 0 ? "#589e47" : "#b42020";
  const platformLabel = EXECUTION_LAYERS[selectedExecutionLayer].label.toUpperCase();
  const totalMargin = 124500 + selectedAssetIndex * 1400 + leverage * 22;
  const positionUtilization = clamp(Math.round(positionPercent * 2.74), 12, 99);
  const placedCount = 4;

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (positionDragRef.current) {
        const delta = (event.clientX - positionDragRef.current.startX) * 0.18;
        setPositionPercent(clamp(Math.round(positionDragRef.current.startValue + delta), 5, 95));
      }

      if (leverageDraggingRef.current && leverageTrackRef.current) {
        const rect = leverageTrackRef.current.getBoundingClientRect();
        const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        setLeverage(clamp(Math.round(ratio * 25), 1, 25));
      }
    };

    const stopDrag = () => {
      positionDragRef.current = null;
      leverageDraggingRef.current = false;
      document.body.style.userSelect = "";
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDrag);
      document.body.style.userSelect = "";
    };
  }, []);

  const selectAssetBySymbol = (symbol) => {
    const nextIndex = ASSETS.findIndex((item) => item.symbol === symbol);
    if (nextIndex >= 0) {
      setSelectedAssetIndex(nextIndex);
    }
  };

  const cycleAsset = (direction) => {
    setSelectedAssetIndex((value) => (value + direction + ASSETS.length) % ASSETS.length);
  };

  const cycleExecutionLayer = (direction) => {
    setSelectedExecutionLayer((value) => (value + direction + EXECUTION_LAYERS.length) % EXECUTION_LAYERS.length);
  };

  const cycleTimeframe = () => {
    setSelectedTimeframe((value) => TIMEFRAMES[(TIMEFRAMES.indexOf(value) + 1) % TIMEFRAMES.length]);
  };

  const cycleRiskMode = () => {
    const modes = Object.keys(RISK_PRESETS);
    setRiskMode((value) => modes[(modes.indexOf(value) + 1) % modes.length]);
  };

  const applySetup = () => {
    setSelectedTimeframe("15M");
    setSelectedExecutionLayer(0);
    setPositionPercent(preset.size);
    setLeverage(preset.leverage);
    setIsShort(false);
    setStreamPaused(false);
  };

  const resetControls = () => {
    setPositionPercent(preset.size);
    setLeverage(preset.leverage);
  };

  const resetAll = () => {
    setSelectedAssetIndex(0);
    setSelectedTimeframe("15M");
    setSelectedExecutionLayer(0);
    setPositionPercent(25);
    setLeverage(10);
    setIsShort(false);
    setRiskMode("Normal");
    setStreamPaused(false);
    setSoundEnabled(true);
    setShowGrid(true);
    setOverviewExpanded(true);
    setFocusRisk(false);
    setSignalSeed((value) => value + 1);
  };

  const handleMatrixAction = (item) => {
    if (item.asset) {
      selectAssetBySymbol(item.asset);
      return;
    }

    switch (item.action) {
      case "togglePause":
        setStreamPaused((value) => !value);
        break;
      case "increaseSize":
        setPositionPercent((value) => clamp(value + 4, 5, 95));
        break;
      case "decreaseSize":
        setPositionPercent((value) => clamp(value - 4, 5, 95));
        break;
      case "increaseLeverage":
        setLeverage((value) => clamp(value + 1, 1, 25));
        break;
      case "setShort":
        setIsShort(true);
        break;
      case "toggleDirection":
        setIsShort((value) => !value);
        break;
      case "refreshSignal":
      case "resetStream":
        setSignalSeed((value) => value + 1);
        break;
      case "toggleGrid":
        setShowGrid((value) => !value);
        break;
      case "cycleExecution":
        cycleExecutionLayer(1);
        break;
      case "cycleExecutionBack":
        cycleExecutionLayer(-1);
        break;
      case "cycleTimeframe":
        cycleTimeframe();
        break;
      case "assetPrev":
        cycleAsset(-1);
        break;
      case "assetNext":
        cycleAsset(1);
        break;
      case "toggleSound":
        setSoundEnabled((value) => !value);
        break;
      case "toggleOverview":
        setOverviewExpanded((value) => !value);
        break;
      case "applySetup":
        applySetup();
        break;
      case "resetControls":
        resetControls();
        break;
      case "resetAll":
        resetAll();
        break;
      case "cycleRiskMode":
        cycleRiskMode();
        break;
      case "focusNarrow":
        setRiskMode("Narrow");
        setFocusRisk(true);
        break;
      case "focusRisk":
        setFocusRisk((value) => !value);
        break;
      case "play":
        setStreamPaused(false);
        break;
      default:
        break;
    }
  };

  const isMatrixActive = (item) => {
    if (item.asset) return asset.symbol === item.asset;
    switch (item.key) {
      case "pause":
      case "wave":
        return streamPaused;
      case "audio":
        return soundEnabled;
      case "grid":
      case "frame":
        return showGrid;
      case "switch":
      case "down":
        return isShort;
      case "square":
        return overviewExpanded;
      case "node":
      case "target":
        return focusRisk;
      case "play":
        return !streamPaused;
      default:
        return false;
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.device}>
        <BraunScrew positionClassName={styles.tl} />
        <BraunScrew positionClassName={styles.tr} />
        <BraunScrew positionClassName={styles.bl} />
        <BraunScrew positionClassName={styles.br} />

        <div className={styles.topStack}>
          <header className={styles.header}>
            <div className={styles.brandLockup}>
              <BraunLogo />
              <div className={styles.brandCopy}>
                <span className={styles.brand}>BRAUN.TRADE 1975</span>
                <span className={styles.model}>TERMINAL V5 / MOD. 8</span>
              </div>
            </div>

            <div className={styles.headerActions}>
              <HeaderActionButton onClick={() => setStreamPaused(false)}>CONNECT</HeaderActionButton>
              <HeaderActionButton onClick={() => {}}>DEPOSIT</HeaderActionButton>
            </div>
          </header>

          <section className={styles.tickerPanel}>
            <div className={styles.assetSummary}>
              <div className={styles.assetOrb} style={{ backgroundColor: asset.orb }} aria-hidden="true" />
              <div className={styles.assetCopy}>
                <div className={styles.assetPair}>{asset.pair}</div>
                <div className={styles.assetPriceRow}>
                  <div className={styles.assetPrice}>{formatUsd(asset.price, priceDecimals)}</div>
                  <div className={styles.assetUnit}>USD</div>
                </div>
                <div className={styles.assetDelta} style={{ color: deltaColor }}>
                  {asset.delta >= 0 ? "+" : ""}
                  {asset.delta.toFixed(priceDecimals)} ({asset.deltaPct >= 0 ? "+" : ""}
                  {asset.deltaPct.toFixed(2)}%)
                </div>
              </div>
            </div>

            <div className={styles.tickerDivider} />

            <div className={styles.metricsPanel}>
              <div className={styles.metricRow}>
                <span className={styles.metricLabel}>TOTAL MARGIN</span>
                <span className={styles.metricValue}>${formatUsd(totalMargin)}</span>
              </div>
              <div className={styles.metricRow}>
                <span className={styles.metricLabel}>AVAILABLE BALANCE</span>
                <span className={styles.metricValue}>{placedCount}</span>
              </div>
              <div className={styles.metricRow}>
                <span className={styles.metricLabel}>POSITIONS</span>
                <span className={styles.metricValue}>{positionUtilization}%</span>
              </div>
            </div>
          </section>
        </div>

        <div className={styles.console}>
          <section className={styles.leftColumn}>
            <h2 className={styles.columnHeading}>TOKEN SELECTION MATRIX</h2>
            <div className={styles.matrix}>
              {MATRIX_ROWS.map((row, rowIndex) => (
                <div className={styles.matrixRow} key={`row-${rowIndex}`}>
                  {row.map((item) => (
                    <MatrixButton item={item} key={item.key} active={isMatrixActive(item)} onClick={() => handleMatrixAction(item)} />
                  ))}
                </div>
              ))}
            </div>

            <h2 className={styles.columnHeading}>EXECUTION LAYER</h2>
            <div className={styles.executionRow}>
              {EXECUTION_LAYERS.map((item, index) => (
                <button
                  type="button"
                  className={`${styles.executionButton} ${selectedExecutionLayer === index ? styles.executionButtonActive : ""}`}
                  key={item.key}
                  onClick={() => setSelectedExecutionLayer(index)}
                  aria-pressed={selectedExecutionLayer === index}
                  aria-label={item.label}
                >
                  <svg viewBox={item.viewBox} aria-hidden="true">
                    {item.content}
                  </svg>
                </button>
              ))}
            </div>

            <div className={styles.recommendedCard}>
              <div className={styles.recommendedHeading}>RECOMMENDED TRADE</div>
              <div className={styles.recommendedBody}>
                <div className={styles.recommendedStats}>
                  <div className={styles.infoRow}>
                    <span className={styles.recommendedLabel}>ENTRY PRICE</span>
                    <span className={styles.recommendedValue}>{RECOMMENDED_TRADE.entryPrice}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.recommendedLabel}>POSITION SIZE</span>
                    <span className={styles.recommendedValue}>{RECOMMENDED_TRADE.positionSize}</span>
                  </div>
                </div>
                <button type="button" className={styles.applyButton} onClick={applySetup}>
                  <span className={styles.applyButtonLabel}>APPLY SETUP</span>
                </button>
              </div>
            </div>

            <div className={styles.marginCard}>
              <div className={styles.marginRow}>
                <span>MARGIN</span>
                <span>{side === "SHORT" ? "ISOLATED" : "CROSS"}</span>
              </div>
              <div className={styles.marginDivider} />
              <div className={styles.marginRow}>
                <span>ACTIVE TOKEN</span>
                <span>{asset.symbol}</span>
              </div>
            </div>
          </section>

          <section className={styles.centerColumn}>
            <div className={styles.streamHeader}>
              <h2 className={styles.columnHeading}>LIVE STREAM</h2>
              <div className={styles.timeframeStrip}>
                {TIMEFRAMES.map((timeframe) => (
                  <button
                    type="button"
                    className={`${styles.timeframeChip} ${selectedTimeframe === timeframe ? styles.timeframeChipActive : ""}`}
                    key={timeframe}
                    onClick={() => setSelectedTimeframe(timeframe)}
                    aria-pressed={selectedTimeframe === timeframe}
                  >
                    {timeframe}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.chartCard}>
              <div className={styles.chartShell}>
                <LiveChart
                  asset={asset}
                  timeframe={selectedTimeframe}
                  side={side}
                  paused={streamPaused}
                  signalSeed={signalSeed}
                  showGrid={showGrid}
                />
                <div className={styles.chartScanlines} />
                <div className={styles.chartGloss} />
              </div>
            </div>

            <div className={styles.thesisCard}>
              <div className={styles.thesisPanel}>
                <div className={styles.thesisHeading}>PULSE THESIS</div>
                <div className={styles.thesisRow}>
                  <span className={styles.thesisLabel}>STYLE</span>
                  <span className={styles.thesisValue}>{asset.thesisStyle}</span>
                </div>
                <div className={styles.thesisRow}>
                  <span className={styles.thesisLabel}>STRATEGY</span>
                  <span className={styles.thesisValue}>{asset.thesisStrategy}</span>
                </div>
                <div className={styles.thesisRow}>
                  <span className={styles.thesisLabel}>WIN RATE</span>
                  <span className={styles.thesisValue}>{asset.thesisWinRate}%</span>
                </div>
                <div className={styles.thesisRow}>
                  <span className={styles.thesisLabel}>SHARPE RATIO</span>
                  <span className={styles.thesisValue}>{asset.thesisSharpe}</span>
                </div>
              </div>
            </div>

          </section>

          <section className={styles.rightColumn}>
            <div className={styles.directionBar}>
              <span className={styles.directionLabel}>DIRECTION</span>
              <div className={styles.directionRow}>
                <span className={!isShort ? styles.directionLong : styles.directionInactive}>LONG</span>
                <button
                  type="button"
                  className={`${styles.directionToggle} ${isShort ? styles.directionToggleShort : ""}`}
                  onClick={() => setIsShort((value) => !value)}
                  aria-pressed={isShort}
                  aria-label="Toggle direction"
                >
                  <div className={styles.directionKnob} />
                </button>
                <span className={isShort ? styles.directionShort : styles.directionInactive}>SHORT</span>
              </div>
            </div>

            <div className={styles.tradePanel}>
              <div className={styles.controlsCard}>
                <div className={styles.sizeControl}>
                  <div className={styles.controlLabel}>POSITION SIZE</div>
                  <button
                    type="button"
                    className={styles.knobOuter}
                    onPointerDown={(event) => {
                      positionDragRef.current = { startX: event.clientX, startValue: positionPercent };
                      document.body.style.userSelect = "none";
                    }}
                    aria-label="Adjust position size"
                  >
                    <div className={styles.knobMiddle}>
                      <div className={styles.knobInner} style={{ transform: `rotate(${((positionPercent - 50) / 50) * 70}deg)` }}>
                        <div className={styles.knobIndicator} />
                      </div>
                    </div>
                  </button>
                  <div className={styles.greenBadge}>
                    {positionPercent}% = ${formatUsd(allocationValue)}
                  </div>
                </div>

                <div className={styles.leverageControl}>
                  <div className={styles.controlLabel}>LEVERAGE</div>
                  <div className={styles.sliderPanel}>
                    <div
                      className={styles.sliderTrack}
                      ref={leverageTrackRef}
                      onPointerDown={(event) => {
                        leverageDraggingRef.current = true;
                        document.body.style.userSelect = "none";
                        const rect = event.currentTarget.getBoundingClientRect();
                        const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
                        setLeverage(clamp(Math.round(ratio * 25), 1, 25));
                      }}
                    >
                      <div className={styles.sliderFill} style={{ width: `${(leverage / 25) * 100}%` }} />
                      <div className={styles.sliderHandle} style={{ left: `calc(${(leverage / 25) * 100}% - 7px)` }} />
                    </div>
                    <div className={styles.sliderTicks}>
                      <span>0</span>
                      <span>5x</span>
                      <span>10x</span>
                      <span>25x</span>
                      <span>MAX</span>
                    </div>
                  </div>
                  <div className={styles.greenBadge}>{leverage}x</div>
                </div>
              </div>

              <div className={styles.bottomCards}>
                <div className={`${styles.riskCard} ${focusRisk ? styles.riskCardFocused : ""}`}>
                  <div className={styles.cardHeading}>RISK PARAMETERS</div>
                  <div className={styles.riskModes}>
                    {Object.keys(RISK_PRESETS).map((mode) => (
                      <button
                        type="button"
                        className={`${styles.modeChip} ${riskMode === mode ? styles.modeChipActive : ""}`}
                        key={mode}
                        onClick={() => setRiskMode(mode)}
                        aria-pressed={riskMode === mode}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                  <div className={styles.riskOutcomes}>
                    <div className={styles.riskOutcome}>
                      <span className={styles.riskOutcomeLabel}>TP1</span>
                      <span className={styles.riskGain}>{preset.tp}</span>
                    </div>
                    <div className={styles.riskOutcome}>
                      <span className={styles.riskOutcomeLabel}>SL1</span>
                      <span className={styles.riskLoss}>{preset.sl}</span>
                    </div>
                  </div>
                </div>

                {overviewExpanded ? (
                  <div className={styles.overviewCard}>
                    <div className={styles.cardHeading}>TRADE OVERVIEW</div>
                    <div className={styles.overviewRow}>
                      <span className={styles.overviewLabel}>WIN RATE</span>
                      <div className={styles.overviewBars}>
                        {Array.from({ length: 7 }, (_, index) => (
                          <span
                            className={`${styles.overviewBar} ${index < Math.round((preset.winRate / 100) * 7) ? styles.overviewBarbright : styles.overviewBarMuted}`}
                            key={`win-${index}`}
                          />
                        ))}
                      </div>
                      <span className={styles.overviewValue}>{preset.winRate}%</span>
                    </div>
                    <div className={styles.overviewRow}>
                      <span className={styles.overviewLabel}>RISK LVL</span>
                      <div className={styles.overviewBars}>
                        {Array.from({ length: 7 }, (_, index) => (
                          <span
                            className={`${styles.overviewBar} ${index < preset.riskBars ? styles.overviewBardeep : styles.overviewBarMuted}`}
                            key={`risk-${index}`}
                          />
                        ))}
                      </div>
                      <span className={styles.overviewValue}>{riskMode === "Narrow" ? "LOW" : riskMode === "Wide" ? "HIGH" : "LOW"}</span>
                    </div>
                    <div className={styles.metaRow}>
                      <span className={styles.overviewLabel}>PLATFORM</span>
                      <span className={styles.metaValue}>{platformLabel}</span>
                    </div>
                    <div className={styles.metaRow}>
                      <span className={styles.overviewLabel}>ORDER MODE</span>
                      <span className={styles.metaValue}>{side}</span>
                    </div>
                  </div>
                ) : (
                  <button type="button" className={`${styles.overviewCard} ${styles.overviewCardCollapsed}`} onClick={() => setOverviewExpanded(true)}>
                    SHOW OVERVIEW
                  </button>
                )}
              </div>
            </div>

            <button type="button" className={`${styles.placeButton} ${isShort ? styles.placeButtonShort : ""}`}>
              <span className={styles.placeDot} aria-hidden="true" />
              <span>{placeLabel}</span>
            </button>
          </section>
        </div>
      </section>
    </main>
  );
}
