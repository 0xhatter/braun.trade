"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV3.module.css";

const pnlRows = [
  { symbol: "BTC", color: "#F7931A", value: "+$1,452.20", positive: true },
  { symbol: "ETH", color: "#627EEA", value: "+$892.41", positive: true },
  { symbol: "SOL", color: "#14F195", value: "-$120.15", positive: false },
  { symbol: "ARB", color: "#28A0F0", value: "+$45.00", positive: true },
];

const accountStats = [
  { label: "Buying Power", value: "$124,500.00" },
  { label: "Active Trades", value: "4" },
  { label: "Win Rate", value: "68.5%" },
];

export default function PulseTraderTerminalV3() {
  const canvasRef = useRef(null);
  const [needleRotation, setNeedleRotation] = useState(-45);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    let frameId = 0;
    let disposed = false;
    const points = Array.from({ length: 80 }, (_, index) => ({
      x: index,
      y: 150 + Math.sin(index * 0.1) * 30 + Math.random() * 20,
    }));

    const resizeCanvas = () => {
      const nextWidth = canvas.parentElement?.offsetWidth ?? 0;
      const nextHeight = canvas.parentElement?.offsetHeight ?? 0;

      if (nextWidth === 0 || nextHeight === 0) return;

      canvas.width = nextWidth;
      canvas.height = nextHeight;
    };

    const animateChart = () => {
      if (disposed) return;

      context.clearRect(0, 0, canvas.width, canvas.height);

      points.push({
        x: points[points.length - 1].x + 1,
        y: points[points.length - 1].y + (Math.random() - 0.5) * 8,
      });
      points.shift();

      context.beginPath();
      context.strokeStyle = "#4ade80";
      context.lineWidth = 2;
      context.shadowBlur = 10;
      context.shadowColor = "#4ade80";

      const spacing = canvas.width / (points.length - 1);

      points.forEach((point, index) => {
        const x = index * spacing;
        const y = (point.y % (canvas.height - 40)) + 20;
        if (index === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      });

      context.stroke();
      context.shadowBlur = 0;

      context.fillStyle = "rgba(74, 222, 128, 0.05)";
      const scanPosition = (Date.now() / 20) % canvas.width;
      context.fillRect(scanPosition, 0, 2, canvas.height);

      frameId = window.requestAnimationFrame(animateChart);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    frameId = window.requestAnimationFrame(animateChart);

    return () => {
      disposed = true;
      window.removeEventListener("resize", resizeCanvas);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const randomRotation = Math.floor(Math.random() * 20) - 70;
      setNeedleRotation(randomRotation);
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.device}>
        <div className={`${styles.screw} ${styles.tl}`} />
        <div className={`${styles.screw} ${styles.tr}`} />
        <div className={`${styles.screw} ${styles.bl}`} />
        <div className={`${styles.screw} ${styles.br}`} />

        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.brand}>PulseTrader</div>
            <div className={styles.mono}>USER ACCOUNT // TERM-V2-ACC</div>
            <div className={styles.navRow}>
              <Link href="/terminal-v2" className={styles.navButton}>
                TRADING
              </Link>
              <span className={styles.navButtonActive}>ACCOUNT OVERVIEW</span>
              <button type="button" className={`${styles.navButton} ${styles.navStatic}`} aria-disabled="true">
                HISTORY
              </button>
              <button type="button" className={`${styles.navButton} ${styles.navStatic}`} aria-disabled="true">
                SECURITY
              </button>
            </div>
          </div>

          <div className={styles.headerMeta}>
            <div className={styles.headerMetaBlock}>
              <div className={styles.label}>Connected Wallet</div>
              <div className={`${styles.mono} ${styles.positive}`}>0x71C...49e1</div>
            </div>
            <div className={styles.headerMetaBlock}>
              <div className={styles.label}>Session Auth</div>
              <div className={`${styles.mono} ${styles.positive}`}>VERIFIED</div>
            </div>
          </div>
        </header>

        <div className={styles.main}>
          <section className={styles.content}>
            <div>
              <div className={styles.contentHeader}>
                <span className={styles.label}>Wallet Balance History (30D)</span>
                <div className={`${styles.mono} ${styles.scopeStatus}`}>SYSTEM-SCAN // ACTIVE</div>
              </div>
              <div className={styles.oscilloscope}>
                <div className={styles.oscilloscopeGrid} />
                <canvas ref={canvasRef} className={styles.walletCanvas} />
                <div className={`${styles.mono} ${styles.scopeIndex}`}>CHART_INDEX: WALLET_VAL_USDC</div>
              </div>
            </div>

            <div className={styles.contentGrid}>
              <div className={styles.panelInset}>
                <span className={styles.label}>Token PnL Breakdown</span>
                <div className={styles.pnlList}>
                  {pnlRows.map((row) => (
                    <div key={row.symbol} className={styles.dataRow}>
                      <span className={styles.tokenLabel}>
                        <span className={styles.dot} style={{ background: row.color }} />
                        {row.symbol}
                      </span>
                      <span className={`${styles.mono} ${row.positive ? styles.positive : styles.negative}`}>{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${styles.panelInset} ${styles.equityCard}`}>
                <div className={styles.label}>Total Equity</div>
                <div className={styles.equityValue}>$42,918.45</div>
                <div className={`${styles.mono} ${styles.equityDelta}`}>▲ +12.4% THIS MONTH</div>
              </div>
            </div>
          </section>

          <aside className={styles.sidebar}>
            <div className={styles.gaugeSection}>
              <span className={styles.label}>Margin Utilization</span>
              <div className={styles.gaugeContainer}>
                <div className={styles.gaugeCenter}>
                  <div className={styles.gaugeNeedle} style={{ transform: `rotate(${needleRotation}deg)` }} />
                  <div className={styles.gaugeCap} />
                </div>
              </div>
              <div className={styles.gaugeReadout}>
                <div className={styles.gaugeValue}>34.2%</div>
                <span className={styles.mono}>SAFE THRESHOLD</span>
              </div>
            </div>

            <div className={`${styles.panelInset} ${styles.statsPanel}`}>
              <span className={styles.label}>Account Stats</span>
              {accountStats.map((stat) => (
                <div key={stat.label} className={styles.statsRow}>
                  <span className={styles.statLabel}>{stat.label}</span>
                  <span className={`${styles.mono} ${styles.positive}`}>{stat.value}</span>
                </div>
              ))}
            </div>

            <div className={styles.sidebarButtons}>
              <button type="button" className={styles.hwButton}>
                Deposit Funds
              </button>
              <button type="button" className={`${styles.hwButton} ${styles.withdrawButton}`}>
                Withdraw
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
