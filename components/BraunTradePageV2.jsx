"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./BraunTradePageV2.module.css";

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

const SIGNAL_ROWS = [
  { side: "LONG", model: "Q-PULSE", style: "DayTrading" },
  { side: "LONG", model: "Q-XTREND", style: "Momentum" },
  { side: "SHORT", model: "Q-XTREND", style: "Momentum" },
  { side: "SHORT", model: "Q-PULSE", style: "DayTrading" },
];

const BOTTOM_DOCK_POSITIONS = [
  {
    asset: "BTC",
    markPrice: "$1.21",
    positionValue: "25.58",
    pnl: "+0.24 (-4.64%)",
    tp: "$1.25",
    sl: "$ 1.19",
  },
  {
    asset: "NEAR",
    markPrice: "$1.21",
    positionValue: "25.58",
    pnl: "+0.24 (-4.64%)",
    tp: "$1.25",
    sl: "$ 1.19",
  },
  {
    asset: "NEAR",
    markPrice: "$1.21",
    positionValue: "25.58",
    pnl: "+0.24 (-4.64%)",
    tp: "$1.25",
    sl: "$ 1.19",
  },
];

const SIDE_SHELF_ROWS = [
  { outerWidth: 229, innerWidth: 233, inset: -4 },
  { outerWidth: 229, innerWidth: 213, inset: 16 },
  { outerWidth: 229, innerWidth: 192, inset: 37 },
  { width: 172 },
  { width: 152 },
  { width: 132 },
  { width: 114 },
  { width: 94 },
];

const CHART_SERIES = [
  [48, 92],
  [68, 46],
  [88, 126],
  [104, 224],
  [124, 256],
  [148, 164],
  [168, 192],
  [192, 122],
  [218, 148],
  [246, 82],
  [284, 78],
  [318, 160],
  [350, 232],
  [382, 284],
  [416, 240],
  [448, 212],
];

const CHART_ORDERBOOK = ["314.40 2.", "314.85 5.", "315.30 3.", "315.75 1.", "316.20 2.", "316.65 2."];
const DISPLAY_MARGIN_TOTAL = 124500;
const DISPLAY_POSITIONS = 68.5;
const DISPLAY_BALANCE = 4;
const POSITION_SIZE_REFERENCE = 2002.76;
const DEFAULT_ACTIVE_TOKEN = "AVAX";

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

function ClosePositionIcon() {
  return (
    <svg viewBox="0 0 256 256" aria-hidden="true">
      <path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z" />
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
  const accent = side === "SHORT" ? "#ff666d" : "#00f0c1";
  const linePoints = CHART_SERIES.map(([x, y]) => `${x},${y}`).join(" ");
  const areaPath = `M ${CHART_SERIES[0][0]} ${CHART_SERIES[0][1]} L ${CHART_SERIES.map(([x, y]) => `${x} ${y}`).join(" L ")} L ${CHART_SERIES[CHART_SERIES.length - 1][0]} 352 L ${CHART_SERIES[0][0]} 352 Z`;
  const displayTicker = asset.symbol === "BTC" ? asset.ticker : "BTC-USD-PERP";

  return (
    <svg className={styles.chartSvg} viewBox="0 0 560 384" aria-label={`${displayTicker} ${timeframe} chart`} role="img">
      <defs>
        <linearGradient id="chartFillV2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="chartShellGlowV2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22252a" />
          <stop offset="100%" stopColor="#101114" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="560" height="384" rx="10" fill="url(#chartShellGlowV2)" />
      <rect x="26" y="18" width="508" height="348" rx="12" fill="#121316" stroke="#090a0c" strokeWidth="1.5" />

      {showGrid
        ? [112, 184, 256, 328, 400].map((x) => <line key={`vx-${x}`} x1={x} y1="34" x2={x} y2="352" stroke="#2a2c31" strokeWidth="1" />)
        : null}
      {showGrid
        ? [54, 110, 166, 222, 278].map((y) => <line key={`hy-${y}`} x1="46" y1={y} x2="432" y2={y} stroke="#24272c" strokeWidth="1" />)
        : null}

      <line x1="182" y1="34" x2="182" y2="352" stroke="#4b5058" strokeDasharray="8 8" strokeWidth="1.6" />

      <path d={areaPath} fill="url(#chartFillV2)" />
      <polyline fill="none" stroke={accent} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" points={linePoints} />

      <text x="46" y="48" fill={accent} fontFamily="Courier New, monospace" fontSize="12" fontWeight="700">
        {displayTicker}
      </text>
      <text x="244" y="48" fill="#a4a9b2" fontFamily="Courier New, monospace" fontSize="11">
        TF {timeframe}
      </text>

      {CHART_ORDERBOOK.map((level, index) => (
        <text
          key={level}
          x="456"
          y={110 + index * 44}
          fill="#d45f65"
          fontFamily="Courier New, monospace"
          fontSize="14"
          textAnchor="start"
        >
          {level}
        </text>
      ))}

      <text x="438" y="332" fill="#eef1f4" fontFamily="Courier New, monospace" fontSize="22" fontWeight="700">
        314.52
      </text>

      {paused ? (
        <text x="458" y="42" fill="#8b9299" fontFamily="Courier New, monospace" fontSize="10">
          HOLD
        </text>
      ) : null}
      <text x="504" y="42" fill="#8b9299" fontFamily="Courier New, monospace" fontSize="10" textAnchor="end">
        S{signalSeed}
      </text>
    </svg>
  );
}

function HeaderActionButton({ children, onClick }) {
  return (
    <button type="button" className={styles.headerActionButton} onClick={onClick}>
      <span className={styles.headerActionButtonLabel}>{children}</span>
    </button>
  );
}

function ArrowUpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 12V4" />
      <path d="M4.5 7.5 8 4l3.5 3.5" />
    </svg>
  );
}

function ArrowDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4v8" />
      <path d="m4.5 8.5 3.5 3.5 3.5-3.5" />
    </svg>
  );
}

function BatteryIcon() {
  return (
    <svg width="14" height="8" viewBox="0 0 14 8" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="10" height="6" rx="1" stroke="currentColor" strokeWidth="1" />
      <rect x="3" y="2.5" width="6" height="3" rx="0.6" fill="currentColor" />
      <rect x="12" y="2.5" width="1.5" height="3" rx="0.5" fill="currentColor" />
    </svg>
  );
}

function SideWingGraphic() {
  return (
    <svg className={styles.sideWing} width="261" height="664" viewBox="0 0 261 664" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="sideWingFill" x1="52" y1="-78" x2="211" y2="664" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F4F5F6" />
          <stop offset="0.52" stopColor="#E7E9EC" />
          <stop offset="1" stopColor="#EEEEEE" />
        </linearGradient>
      </defs>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M261 663.998H204.64C194.935 663.998 186.146 658.27 182.227 649.393L49.052 347.723L49.043 347.728L7.796 254.308C2.655 242.665 0 230.078 0 217.351V0H261V663.998ZM1 217.351C1 229.939 3.627 242.389 8.711 253.904L49.947 347.302L49.957 347.298L183.142 648.988C186.901 657.504 195.331 662.998 204.64 662.998H260V1H1V217.351Z"
        fill="url(#sideWingFill)"
      />
      <path
        d="M1 217.351C1 229.939 3.627 242.389 8.711 253.904L49.947 347.302L49.957 347.298L183.142 648.988C186.901 657.504 195.331 662.998 204.64 662.998H260V1H1V217.351Z"
        fill="#EEEEEE"
      />
    </svg>
  );
}

export default function BraunTradePageV2() {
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
  const [activeToken, setActiveToken] = useState(DEFAULT_ACTIVE_TOKEN);
  const positionDragRef = useRef(null);
  const leverageTrackRef = useRef(null);
  const leverageDraggingRef = useRef(false);

  const asset = ASSETS[selectedAssetIndex];
  const side = isShort ? "SHORT" : "LONG";
  const preset = RISK_PRESETS[riskMode];
  const allocationValue = (POSITION_SIZE_REFERENCE * positionPercent) / 100;
  const placeLabel = `PLACE ${side}`;
  const priceDecimals = asset.price > 1000 ? 1 : 2;
  const deltaColor = asset.delta >= 0 ? "#589e47" : "#b42020";
  const platformLabel = EXECUTION_LAYERS[selectedExecutionLayer].label.toUpperCase();
  const totalMargin = DISPLAY_MARGIN_TOTAL;
  const positionUtilization = DISPLAY_POSITIONS;
  const placedCount = DISPLAY_BALANCE;
  const signalTicker = "BTC";
  const signalBattery = "89%";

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
    setActiveToken(DEFAULT_ACTIVE_TOKEN);
    setSignalSeed((value) => value + 1);
  };

  const handleMatrixAction = (item) => {
    if (item.asset) {
      setActiveToken(item.asset);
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
    if (item.asset) return activeToken === item.asset;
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
      <section className={styles.v2Frame}>
        <aside className={styles.sideConsole}>
          <div className={styles.sideRail}>
            <button type="button" className={styles.sideRailButton} aria-label="Scroll signals up">
              <ArrowUpIcon />
            </button>
            <button type="button" className={styles.sideRailButton} aria-label="Scroll signals down">
              <ArrowDownIcon />
            </button>
          </div>

          <div className={styles.signalPanel}>
            <div className={styles.signalBattery}>
              <span className={styles.signalBatteryIcon}>
                <BatteryIcon />
              </span>
              <span>{signalBattery}</span>
            </div>

            <div className={styles.signalTickerCard}>
              <span className={styles.signalBadge}>TRADE SIGNALS</span>
              <span className={styles.signalTicker}>{signalTicker}</span>
            </div>

            <div className={styles.signalFeed}>
              {SIGNAL_ROWS.map((row) => (
                <div className={styles.signalRow} key={`${row.side}-${row.model}-${row.style}`}>
                  <span className={styles.signalSide}>{row.side}</span>
                  <span className={styles.signalModel}>{row.model}</span>
                  <span className={styles.signalStyle}>{row.style}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <SideWingGraphic />

        <div className={styles.sideShelfStack} aria-hidden="true">
          {SIDE_SHELF_ROWS.map((row, index) => (
            <div
              className={row.outerWidth ? styles.sideShelfRow : styles.sideShelf}
              key={`shelf-${row.outerWidth ?? row.width}-${index}`}
              style={{ width: row.outerWidth ?? row.width }}
            >
              {row.innerWidth ? (
                <div className={styles.sideShelfInset} style={{ width: row.innerWidth, left: row.inset }} />
              ) : null}
            </div>
          ))}
        </div>

        <section className={styles.v2Device}>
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
                <span>{activeToken}</span>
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

        <div className={styles.bottomDock}>
          <div className={styles.bottomDockPanel}>
            {BOTTOM_DOCK_POSITIONS.map((position, index) => (
              <div className={styles.bottomDockRow} key={`${position.asset}-${index}`}>
                <span className={styles.bottomDockCell} style={{ width: "100px" }}>
                  Asset: {position.asset}
                </span>
                <span className={styles.bottomDockCell} style={{ width: "143px" }}>
                  Mark price: {position.markPrice}
                </span>
                <span className={styles.bottomDockCell} style={{ width: "177px" }}>
                  Position Value: {position.positionValue}
                </span>
                <span className={styles.bottomDockCell} style={{ width: "160px" }}>
                  pnl: {position.pnl}
                </span>
                <span className={styles.bottomDockCell} style={{ width: "68px" }}>
                  TP:{position.tp}
                </span>
                <span className={styles.bottomDockCell} style={{ width: "76px" }}>
                  SL:{position.sl}
                </span>
                <span className={styles.bottomDockClose}>
                  <span className={styles.bottomDockCloseLabel}>Close Position:</span>
                  <button type="button" className={styles.bottomDockCloseButton} aria-label={`Close ${position.asset} position`}>
                    <ClosePositionIcon />
                  </button>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
