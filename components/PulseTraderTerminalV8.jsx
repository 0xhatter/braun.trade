"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV8.module.css";

const riskModes = ["NARROW", "NORMAL", "WIDE"];

function Screw({ className }) {
  return <div className={`${styles.screw} ${className}`} aria-hidden="true" />;
}

function CodeLine({ label, value, valueClassName = "" }) {
  return (
    <div className={styles.codeLine}>
      <span className={styles.tLabel}>{label}</span>
      <span className={`${styles.tMono} ${styles.valueStrong} ${valueClassName}`}>{value}</span>
    </div>
  );
}

function ArrowPairIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3L4 7l4 4" />
      <path d="M4 7h16" />
      <path d="M16 21l4-4-4-4" />
      <path d="M20 17H4" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--engraving)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function MarketIcon() {
  return (
    <div className={styles.btcIcon}>
      <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
        <path d="M14.65,11.08A4.14,4.14,0,0,0,16.82,7.5c0-2.8-2.22-3.8-5.34-3.8H7.31v16.6h4.51c3.48,0,5.77-1.2,5.77-4.27A4.27,4.27,0,0,0,14.65,11.08ZM10.51,6h.88c1.37,0,2.26.43,2.26,1.54s-.88,1.55-2.25,1.55H10.51Zm1.16,11.91H10.51v-3.5h1.22c1.64,0,2.68.52,2.68,1.75S13.31,17.91,11.67,17.91Z" transform="translate(-1.31 -1.7)" />
      </svg>
    </div>
  );
}

function PlatformIcon() {
  return (
    <div className={styles.decibelIcon}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5L6 9H2v6h4l5 4V5z" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
    </div>
  );
}

export default function PulseTraderTerminalV8() {
  const trackRef = useRef(null);
  const [sliderPercent, setSliderPercent] = useState(0);
  const [riskMode, setRiskMode] = useState("NORMAL");
  const [leverage, setLeverage] = useState(3);

  useEffect(() => {
    const move = (clientX) => {
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const next = ((clientX - rect.left) / rect.width) * 100;
      setSliderPercent(Math.max(0, Math.min(100, next)));
    };

    const handlePointerMove = (event) => move(event.clientX);
    const handlePointerUp = () => {
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    const knob = document.getElementById("terminal-v8-slider-knob");
    const track = trackRef.current;
    if (!knob || !track) return undefined;

    const startDrag = (event) => {
      event.preventDefault();
      document.body.style.userSelect = "none";
      move(event.clientX);
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    };

    knob.addEventListener("pointerdown", startDrag);
    track.addEventListener("pointerdown", startDrag);

    return () => {
      knob.removeEventListener("pointerdown", startDrag);
      track.removeEventListener("pointerdown", startDrag);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const displayedPosition = `${sliderPercent.toFixed(0)}%`;
  const usdcAmount = (sliderPercent * 0.42).toFixed(2);

  return (
    <main className={styles.page}>
      <div className={styles.device}>
        <Screw className={styles.tl} />
        <Screw className={styles.tr} />
        <Screw className={styles.bl} />
        <Screw className={styles.br} />

        <header className={styles.header}>
          <span className={styles.tBrand}>Trade Controls</span>
          <div className={`${styles.tMono} ${styles.headerStatus}`}>
            <span>47m</span>
            <ArrowPairIcon />
            <ChevronRightIcon />
          </div>
        </header>

        <section className={styles.topSelectors}>
          <div className={styles.selectorGroup}>
            <span className={styles.tLabel}>Market</span>
            <button type="button" className={`${styles.btn} ${styles.selectorButton}`}>
              <MarketIcon />
              <span className={`${styles.tMono} ${styles.selectorStrong}`}>BTC-USD</span>
            </button>
          </div>

          <div className={styles.selectorGroup}>
            <span className={styles.tLabel}>Platform</span>
            <button type="button" className={`${styles.btn} ${styles.selectorButton}`}>
              <PlatformIcon />
              <span className={`${styles.tMono} ${styles.selectorStrong}`}>Decibel</span>
            </button>
          </div>
        </section>

        <section className={styles.marketInfo}>
          <CodeLine label="Suggested entry" value="$69,614" />
          <CodeLine label="Current entry" value="$69,947" />
          <CodeLine label="Available margin" value="$57.76" />
        </section>

        <section className={styles.leverageRow}>
          <span className={styles.tLabel}>Leverage</span>
          <button
            type="button"
            className={`${styles.btn} ${styles.leverageButton}`}
            onClick={() => setLeverage((current) => (current >= 10 ? 1 : current + 1))}
          >
            <span className={`${styles.tMono} ${styles.leverageValue}`}>{leverage}x</span>
            <EditIcon />
          </button>
        </section>

        <section className={styles.panelInset}>
          <div className={styles.suggestedRow}>
            <div className={styles.suggestedMeta}>
              <span className={styles.tLabel}>Suggested:</span>
              <span className={`${styles.tMono} ${styles.suggestedValue}`}>$11.24</span>
              <div className={styles.safeSizeMeta}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
                <span className={styles.safeLabel}>Safe size</span>
              </div>
            </div>

            <div className={styles.recommendCard}>
              <div className={styles.recommendTitle}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--accent-yellow)" stroke="none">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                <span className={styles.recommendText}>Recommended Size</span>
              </div>
              <button type="button" className={`${styles.btn} ${styles.applyButton}`}>
                Apply
              </button>
            </div>

            <div className={styles.statsGrid}>
              <div className={styles.statBlock}>
                <span className={styles.statLabel}>Margin</span>
                <span className={styles.statValue}>$3.75</span>
              </div>
              <div className={styles.statBlock}>
                <span className={styles.statLabel}>Position</span>
                <span className={styles.statValue}>$11.24</span>
              </div>
              <div className={styles.statBlock}>
                <span className={styles.statLabel}>Risk</span>
                <span className={styles.statValue}>
                  0.13% <span className={styles.statMuted}>of acct</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.positionSection}>
          <div className={styles.positionRow}>
            <span className={styles.tLabel}>Position Size</span>
            <div className={styles.positionReadout}>
              <span className={`${styles.tMono} ${styles.selectorStrong}`}>{usdcAmount} USDC</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--ink-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className={styles.sliderRow}>
            <div className={styles.sliderWrap}>
              <div ref={trackRef} className={styles.sliderTrack}>
                <button
                  id="terminal-v8-slider-knob"
                  type="button"
                  className={styles.sliderKnob}
                  style={{ left: `${sliderPercent}%` }}
                  aria-label="Adjust position size"
                />
                <div className={styles.tick25} />
                <div className={styles.tick50} />
                <div className={styles.tick75} />
                <div className={styles.tick100} />
              </div>
            </div>
            <div className={styles.sliderDisplay}>{displayedPosition}</div>
          </div>
        </section>

        <section className={styles.slTpSection}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Stop Loss &amp; Take Profit</span>
            <div className={styles.sectionMeta}>
              USDC
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className={styles.riskModeRow}>
            {riskModes.map((mode) => (
              <button
                key={mode}
                type="button"
                className={`${styles.btn} ${styles.riskModeButton} ${riskMode === mode ? styles.riskModeActive : ""}`}
                onClick={() => setRiskMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className={styles.inputStack}>
            <div className={styles.inputInset}>
              <span className={styles.tLabel}>Take profit 1</span>
              <div className={styles.inputValueGroup}>
                <span className={`${styles.tMono} ${styles.inputValue}`}>
                  0.00 <span className={styles.inputSuffix}>USDC</span>
                </span>
                <div className={`${styles.badge} ${styles.badgeGreen}`}>+1.2%</div>
              </div>
            </div>

            <div className={styles.inputInset}>
              <span className={styles.tLabel}>Stop loss 1</span>
              <div className={styles.inputValueGroup}>
                <span className={`${styles.tMono} ${styles.inputValue}`}>
                  0.00 <span className={styles.inputSuffix}>USDC</span>
                </span>
                <div className={`${styles.badge} ${styles.badgeRed}`}>-1.3%</div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.overviewSection}>
          <span className={styles.sectionTitle}>Trade Overview</span>
          <div className={styles.overviewStack}>
            <CodeLine label="Potential profit" value="+$0.00" valueClassName={styles.textGreen} />
            <CodeLine label="Potential loss" value="-$0.00" valueClassName={styles.textRed} />
          </div>
        </section>

        <button type="button" className={styles.execButton}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
          <span className={styles.execText}>PLACE LONG ORDER [BTC - USD]</span>
        </button>
      </div>
    </main>
  );
}
