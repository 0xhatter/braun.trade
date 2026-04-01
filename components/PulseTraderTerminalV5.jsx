"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV5.module.css";

const TIMEFRAMES = ["1M", "5M", "15M", "1H"];
const EXECUTION_LAYERS = ["Hyperliquid", "Ostium", "Lighter"];
const ASSETS = [
  { symbol: "BTC", color: "#F7931A", price: "70,078.0", delta: "+0.16%", ticker: "BTC-USD-PERP" },
  { symbol: "ETH", color: "#627EEA", price: "3,842.2", delta: "+0.42%", ticker: "ETH-USD-PERP" },
  { symbol: "SOL", color: "#14F195", price: "182.47", delta: "-0.24%", ticker: "SOL-USD-PERP" },
  { symbol: "ARB", color: "#28A0F0", price: "1.92", delta: "+1.83%", ticker: "ARB-USD-PERP" },
  { symbol: "LINK", color: "#2A5ADA", price: "23.18", delta: "+0.37%", ticker: "LINK-USD-PERP" },
  { symbol: "OP", color: "#FF0420", price: "4.71", delta: "-0.19%", ticker: "OP-USD-PERP" },
  { symbol: "GMX", color: "#005BCA", price: "54.42", delta: "+0.61%", ticker: "GMX-USD-PERP" },
  { symbol: "AAVE", color: "#B6509E", price: "129.58", delta: "+0.28%", ticker: "AAVE-USD-PERP" },
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function HardwareButton({ children, active = false, className = "", onClick, ...props }) {
  return (
    <button
      type="button"
      className={[styles.hwBtn, active ? styles.isActive : "", className].filter(Boolean).join(" ")}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

function TimeframeGroup({ value, onChange }) {
  return (
    <div className={[styles.panelInset, styles.timeframePanel].join(" ")}>
      {TIMEFRAMES.map((timeframe) => (
        <HardwareButton
          key={timeframe}
          active={value === timeframe}
          className={styles.timeframeButton}
          onClick={() => onChange(timeframe)}
          aria-pressed={value === timeframe}
        >
          {timeframe}
        </HardwareButton>
      ))}
    </div>
  );
}

function AssetGrid({ value, onChange }) {
  return (
    <div>
      <span className={styles.label}>Asset Selection</span>
      <div className={[styles.panelInset, styles.assetGrid].join(" ")}>
        {ASSETS.map((asset) => (
          <HardwareButton
            key={asset.symbol}
            active={value.symbol === asset.symbol}
            className={styles.tokenButton}
            onClick={() => onChange(asset)}
            aria-pressed={value.symbol === asset.symbol}
          >
            <span className={styles.tokenBadge} style={{ background: asset.color }} />
            <span>{asset.symbol}</span>
          </HardwareButton>
        ))}
      </div>
    </div>
  );
}

function ExecutionLayerGroup({ value, onChange }) {
  return (
    <div>
      <span className={styles.label}>Execution Layer</span>
      <div className={[styles.panelInset, styles.executionGroup].join(" ")}>
        {EXECUTION_LAYERS.map((layer) => (
          <HardwareButton
            key={layer}
            active={value === layer}
            className={styles.executionButton}
            onClick={() => onChange(layer)}
            aria-pressed={value === layer}
          >
            {layer}
          </HardwareButton>
        ))}
      </div>
    </div>
  );
}

function LeverageControl({ value, onChange }) {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const stopDrag = () => {
      draggingRef.current = false;
      document.body.style.userSelect = "";
    };

    const handleMove = (clientY) => {
      if (!draggingRef.current || !trackRef.current) return;

      const rect = trackRef.current.getBoundingClientRect();
      const knobHeight = 14;
      const maxTop = rect.height - knobHeight;
      const top = clamp(clientY - rect.top - knobHeight / 2, 0, maxTop);
      onChange(Math.round(1 + (1 - top / maxTop) * 49));
    };

    const handlePointerMove = (event) => handleMove(event.clientY);

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDrag);
      document.body.style.userSelect = "";
    };
  }, [onChange]);

  const maxTop = 106;
  const top = maxTop - ((value - 1) / 49) * maxTop;

  return (
    <div>
      <span className={[styles.label, styles.centerLabel].join(" ")}>Leverage</span>
      <div className={[styles.panelInset, styles.controlBody].join(" ")}>
        <span className={styles.monoLarge}>{value}x</span>
        <div className={styles.faderTrack} ref={trackRef}>
          <button
            type="button"
            className={styles.faderKnob}
            style={{ top: `${top}px` }}
            onPointerDown={() => {
              draggingRef.current = true;
              document.body.style.userSelect = "none";
            }}
            aria-label="Adjust leverage"
          />
        </div>
      </div>
    </div>
  );
}

function PositionSizeControl({ angle, onChange }) {
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    const stopDrag = () => {
      draggingRef.current = false;
      document.body.style.userSelect = "";
    };

    const handlePointerMove = (event) => {
      if (!draggingRef.current) return;
      const delta = event.clientX - lastXRef.current;
      lastXRef.current = event.clientX;
      onChange((current) => clamp(current + delta * 1.5, -150, 150));
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDrag);
      document.body.style.userSelect = "";
    };
  }, [onChange]);

  const size = Math.round(((angle + 150) / 300) * 100);

  return (
    <div>
      <span className={[styles.label, styles.centerLabel].join(" ")}>Position Size</span>
      <div className={[styles.panelInset, styles.controlBody].join(" ")}>
        <span className={styles.monoLarge}>{size}%</span>
        <div className={styles.dialAssembly}>
          <button
            type="button"
            className={styles.dial}
            style={{ transform: `rotate(${angle}deg)` }}
            onPointerDown={(event) => {
              draggingRef.current = true;
              lastXRef.current = event.clientX;
              document.body.style.userSelect = "none";
            }}
            aria-label="Adjust position size"
          >
            <span className={styles.dialIndicator} />
          </button>
        </div>
      </div>
    </div>
  );
}

function DirectionAndExecution({ isShort, onToggle }) {
  return (
    <div className={styles.executionStack}>
      <div className={[styles.panelInset, styles.directionPanel].join(" ")}>
        <span className={[styles.label, styles.compactLabel].join(" ")}>Direction</span>

        <div className={styles.directionRow}>
          <span className={!isShort ? styles.directionLong : styles.directionInactive}>LONG</span>
          <button
            type="button"
            className={[styles.directionToggle, isShort ? styles.directionToggleShort : ""].filter(Boolean).join(" ")}
            onClick={onToggle}
            aria-pressed={isShort}
            aria-label="Toggle direction"
          >
            <span className={styles.directionKnob} />
          </button>
          <span className={isShort ? styles.directionShort : styles.directionInactive}>SHORT</span>
        </div>
      </div>

      <button type="button" className={[styles.execButton, isShort ? styles.execButtonShort : ""].filter(Boolean).join(" ")}>
        <span className={styles.execLed} />
        <span>{isShort ? "PLACE SHORT" : "PLACE LONG"}</span>
      </button>

      <div className={styles.balanceRow}>
        <div>
          <span className={[styles.label, styles.compactLabel].join(" ")}>Margin Avl.</span>
          <div className={styles.monoLarge}>$518.68</div>
        </div>
        <div className={styles.balanceRight}>
          <span className={[styles.label, styles.compactLabel].join(" ")}>Total USDC</span>
          <div className={styles.mono}>$681.92</div>
        </div>
      </div>
    </div>
  );
}

function LiveMarketStream({ ticker, timeframe }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    const volatility = { "1M": 12, "5M": 10, "15M": 7, "1H": 5 };
    const points = Array.from({ length: 100 }, () => 0);
    let frameId = 0;
    let disposed = false;

    const resize = () => {
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;

      if (width === 0 || height === 0) return;

      canvas.width = width;
      canvas.height = height;
    };

    const draw = () => {
      if (disposed) return;

      resize();
      context.clearRect(0, 0, canvas.width, canvas.height);

      context.beginPath();
      context.strokeStyle = "rgba(255, 90, 32, 0.05)";
      context.lineWidth = 1;

      for (let index = 0; index < 10; index += 1) {
        const y = (canvas.height / 10) * index;
        const x = (canvas.width / 10) * index;
        context.moveTo(0, y);
        context.lineTo(canvas.width, y);
        context.moveTo(x, 0);
        context.lineTo(x, canvas.height);
      }

      context.stroke();

      points.push(clamp(points[points.length - 1] + (Math.random() - 0.5) * volatility[timeframe], -canvas.height * 0.32, canvas.height * 0.32));
      points.shift();

      context.beginPath();
      context.strokeStyle = "#FF5A20";
      context.lineWidth = 2;

      const step = canvas.width / (points.length - 1);
      points.forEach((point, index) => {
        const x = index * step;
        const y = canvas.height / 2 + point;

        if (index === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      });

      context.stroke();
      frameId = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    frameId = window.requestAnimationFrame(draw);

    return () => {
      disposed = true;
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(frameId);
    };
  }, [timeframe]);

  return (
    <div className={styles.signalMount}>
      <div className={styles.signalCard}>
        <div className={styles.chartHud}>
          <span className={styles.chartCaption}>SIGNAL_LOCKED // SOCKET_EST</span>
          <span className={styles.chartTicker}>{ticker}</span>
        </div>
        <canvas ref={canvasRef} className={styles.chartCanvas} />
      </div>
    </div>
  );
}

export default function PulseTraderTerminalV5() {
  const [selectedTimeframe, setSelectedTimeframe] = useState("5M");
  const [selectedAsset, setSelectedAsset] = useState(ASSETS[0]);
  const [selectedExecutionLayer, setSelectedExecutionLayer] = useState(EXECUTION_LAYERS[0]);
  const [leverage, setLeverage] = useState(10);
  const [positionAngle, setPositionAngle] = useState(-45);
  const [isShort, setIsShort] = useState(false);

  const statusText = selectedExecutionLayer === "Hyperliquid" ? "Online / Arb-Main" : `Online / ${selectedExecutionLayer}`;
  const deltaClass = selectedAsset.delta.startsWith("-") ? styles.deltaDown : styles.deltaUp;

  return (
    <main className={styles.page}>
      <div className={styles.device}>
        <div className={`${styles.screw} ${styles.tl}`} />
        <div className={`${styles.screw} ${styles.tr}`} />
        <div className={`${styles.screw} ${styles.bl}`} />
        <div className={`${styles.screw} ${styles.br}`} />

        <header className={styles.header}>
          <div className={styles.brandLockup}>
            <span className={styles.brand}>PulseTrader</span>
            <span className={styles.model}>Terminal v5</span>
          </div>

          <div className={styles.headerMetrics}>
            <div className={styles.metricBlock}>
              <div className={[styles.label, styles.compactLabel].join(" ")}>Mark Price</div>
              <div className={styles.metricRow}>
                <span className={styles.metricValue}>{selectedAsset.price}</span>
                <span className={[styles.mono, styles.metricDelta, deltaClass].join(" ")}>{selectedAsset.delta}</span>
              </div>
            </div>

            <div className={[styles.metricBlock, styles.statusBlock].join(" ")}>
              <div className={[styles.label, styles.compactLabel].join(" ")}>Status</div>
              <div className={styles.statusValue}>{statusText}</div>
            </div>
          </div>
        </header>

        <div className={styles.layout}>
          <section className={styles.chartColumn}>
            <div className={styles.chartHeader}>
              <span className={styles.label}>Live Market Stream</span>
              <TimeframeGroup value={selectedTimeframe} onChange={setSelectedTimeframe} />
            </div>

            <LiveMarketStream ticker={selectedAsset.ticker} timeframe={selectedTimeframe} />
          </section>

          <aside className={styles.sidebar}>
            <AssetGrid value={selectedAsset} onChange={setSelectedAsset} />
            <ExecutionLayerGroup value={selectedExecutionLayer} onChange={setSelectedExecutionLayer} />

            <section className={styles.controlGrid}>
              <LeverageControl value={leverage} onChange={setLeverage} />
              <PositionSizeControl angle={positionAngle} onChange={setPositionAngle} />
            </section>

            <DirectionAndExecution isShort={isShort} onToggle={() => setIsShort((value) => !value)} />
          </aside>
        </div>
      </div>
    </main>
  );
}
