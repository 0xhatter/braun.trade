"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV2.module.css";

const tabs = [
  { id: "matrix", label: "TOKEN MATRIX", href: "/terminal-v2/token-matrix" },
  { id: "risk", label: "RISK PARAMS" },
  { id: "size", label: "POSITION SIZE", href: "/terminal-v2" },
];

function TerminalTabButton({ tab, activeTab }) {
  const className = [
    styles.tabButton,
    activeTab === tab.id ? styles.tabButtonActive : "",
    !tab.href ? styles.tabButtonStatic : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (!tab.href) {
    return (
      <button type="button" className={className} aria-disabled="true">
        {tab.label}
      </button>
    );
  }

  return (
    <Link href={tab.href} className={className}>
      {tab.label}
    </Link>
  );
}

function PriceMonitor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    let frameId = 0;
    let disposed = false;
    const data = Array(120).fill(70);

    const resizeCanvas = () => {
      const nextWidth = canvas.offsetWidth;
      const nextHeight = canvas.offsetHeight;

      if (nextWidth === 0 || nextHeight === 0) return;

      canvas.width = nextWidth;
      canvas.height = nextHeight;
    };

    const draw = () => {
      if (disposed) return;

      resizeCanvas();
      context.clearRect(0, 0, canvas.width, canvas.height);

      data.push(data[data.length - 1] + (Math.random() - 0.5) * 8);
      data.shift();

      context.beginPath();
      context.strokeStyle = "#FF5A20";
      context.lineWidth = 2.5;
      context.lineJoin = "round";

      data.forEach((point, index) => {
        const x = (index / data.length) * canvas.width;
        const y = canvas.height - (point % canvas.height);
        if (index === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      });

      context.stroke();
      frameId = window.requestAnimationFrame(draw);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    frameId = window.requestAnimationFrame(draw);

    return () => {
      disposed = true;
      window.removeEventListener("resize", resizeCanvas);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div className={styles.monitorSection}>
      <span className={styles.tLabelBlock}>Price Monitor</span>
      <div className={styles.sigCard}>
        <canvas ref={canvasRef} className={styles.waveCanvas} />
        <div className={styles.monitorLabel}>BTC-USD-PERP // LIVE</div>
      </div>
    </div>
  );
}

function TerminalSidebar() {
  const [isShort, setIsShort] = useState(false);

  return (
    <aside className={styles.sidebar}>
      <div>
        <span className={styles.tLabel}>Mark Price</span>
        <div className={styles.tValue}>
          70,078.0 <span className={styles.valueUnit}>USD</span>
        </div>
        <div className={`${styles.tMono} ${styles.priceUp}`}>+114.00 (+0.16%)</div>
      </div>

      <div className={styles.panelInset}>
        <div className={styles.directionHeader}>
          <span className={styles.tLabel}>Direction</span>
          <button
            type="button"
            className={`${styles.dirToggle} ${isShort ? styles.dirToggleShort : ""}`}
            onClick={() => setIsShort((value) => !value)}
            aria-label="Toggle position direction"
          >
            <div className={styles.dirToggleKnob} />
          </button>
        </div>
        <div className={styles.directionLabels}>
          <span className={!isShort ? styles.directionLongActive : styles.directionDim}>LONG</span>
          <span className={isShort ? styles.directionShortActive : styles.directionDim}>SHORT</span>
        </div>
      </div>

      <div className={styles.sidebarBottom}>
        <div className={styles.balanceCard}>
          <div className={styles.balanceRow}>
            <span className={styles.tLabelMuted}>Margin Avl</span>
            <span className={`${styles.tMono} ${styles.metaStrong}`}>$518.68</span>
          </div>
          <div className={styles.balanceRow}>
            <span className={styles.tLabelMuted}>Total USDC</span>
            <span className={styles.tMono}>$681.92</span>
          </div>
        </div>

        <button type="button" className={`${styles.hwButton} ${styles.execButton} ${isShort ? styles.execShort : ""}`}>
          <div className={styles.execLed} />
          <span>{isShort ? "PLACE SHORT" : "PLACE LONG"}</span>
        </button>
      </div>
    </aside>
  );
}

export function PulseTraderTerminalLayout({ activeTab, children }) {
  return (
    <main className={styles.page}>
      <div className={styles.device}>
        <div className={`${styles.screw} ${styles.tl}`} />
        <div className={`${styles.screw} ${styles.tr}`} />
        <div className={`${styles.screw} ${styles.bl}`} />
        <div className={`${styles.screw} ${styles.br}`} />

        <header className={styles.header}>
          <div>
            <div className={styles.tBrand}>PulseTrader</div>
            <div className={styles.tMono}>SYSTEM 45 // TERM-V2</div>
          </div>
          <div className={styles.headerMeta}>
            <div className={styles.metaBlock}>
              <div className={styles.tLabel}>Network</div>
              <div className={`${styles.tMono} ${styles.metaStrong}`}>ARB-MAINNET</div>
            </div>
            <div className={styles.metaBlock}>
              <div className={styles.tLabel}>Latency</div>
              <div className={`${styles.tMono} ${styles.latencyOk}`}>24ms</div>
            </div>
          </div>
        </header>

        <div className={styles.layout}>
          <section className={styles.mainPanel}>
            <div className={styles.tabStrip}>
              {tabs.map((tab) => (
                <TerminalTabButton key={tab.id} tab={tab} activeTab={activeTab} />
              ))}
            </div>

            <div className={styles.tabContent}>{children}</div>

            <PriceMonitor />
          </section>

          <TerminalSidebar />
        </div>
      </div>
    </main>
  );
}
