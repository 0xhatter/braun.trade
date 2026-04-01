"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV7.module.css";

const assets = ["BTC", "ETH", "SOL", "ARB", "AVAX", "LINK", "UNI", "OP"];
const riskPresets = ["Narrow", "Normal", "Wide"];
const timeframes = ["1M", "5M", "15M", "1H", "4H", "1D"];
const venues = ["Hyperliquid", "Ostium", "Lighter", "Polymarket"];

function useHeroChart(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    let frameId = 0;
    let disposed = false;
    const data = Array.from({ length: 150 }, () => Math.random() * 200 + 300);

    const resize = () => {
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;

      if (!width || !height) return;

      canvas.width = width;
      canvas.height = height;
    };

    const draw = () => {
      if (disposed) return;

      resize();
      context.clearRect(0, 0, canvas.width, canvas.height);

      context.strokeStyle = "rgba(255, 90, 32, 0.05)";
      context.lineWidth = 1;

      for (let x = 0; x < canvas.width; x += 40) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, canvas.height);
        context.stroke();
      }

      for (let y = 0; y < canvas.height; y += 40) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(canvas.width, y);
        context.stroke();
      }

      const step = canvas.width / (data.length - 1);
      context.beginPath();
      context.moveTo(0, data[0]);

      for (let index = 1; index < data.length; index += 1) {
        context.lineTo(index * step, data[index]);
      }

      context.shadowBlur = 15;
      context.shadowColor = "rgba(255, 90, 32, 0.5)";
      context.strokeStyle = "#FF5A20";
      context.lineWidth = 2;
      context.stroke();
      context.shadowBlur = 0;

      data.push(data[data.length - 1] + (Math.random() - 0.5) * 10);
      data.shift();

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
  }, [canvasRef]);
}

export default function PulseTraderTerminalV7() {
  const canvasRef = useRef(null);
  const dialRef = useRef(null);
  const dialAngleRef = useRef(0);

  const [activeAsset, setActiveAsset] = useState("BTC");
  const [riskPreset, setRiskPreset] = useState("Normal");
  const [timeframe, setTimeframe] = useState("5M");
  const [venue, setVenue] = useState("Hyperliquid");
  const [isLong, setIsLong] = useState(true);
  const [dialAngle, setDialAngle] = useState(0);
  const [leverageTop, setLeverageTop] = useState(40);

  useHeroChart(canvasRef);

  useEffect(() => {
    const dial = dialRef.current;
    if (!dial) return undefined;

    let dragging = false;
    let lastX = 0;

    const handlePointerMove = (event) => {
      if (!dragging) return;

      const delta = event.clientX - lastX;
      lastX = event.clientX;
      dialAngleRef.current = Math.max(-140, Math.min(140, dialAngleRef.current + delta * 0.8));
      setDialAngle(dialAngleRef.current);
    };

    const handlePointerUp = () => {
      dragging = false;
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    const handlePointerDown = (event) => {
      dragging = true;
      lastX = event.clientX;
      document.body.style.userSelect = "none";
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    };

    dial.addEventListener("pointerdown", handlePointerDown);

    return () => {
      dial.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  useEffect(() => {
    const handlePointerUp = () => {
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    const handlePointerMove = (event) => {
      const track = document.getElementById("terminal-v7-fader-track");
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const knobHeight = 14;
      const nextTop = Math.max(0, Math.min(rect.height - knobHeight, event.clientY - rect.top - knobHeight / 2));
      setLeverageTop(nextTop);
    };

    const knob = document.getElementById("terminal-v7-fader-knob");
    if (!knob) return undefined;

    const handlePointerDown = (event) => {
      event.preventDefault();
      document.body.style.userSelect = "none";
      handlePointerMove(event);
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    };

    knob.addEventListener("pointerdown", handlePointerDown);

    return () => {
      knob.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const sizeValue = `${Math.round(((dialAngle + 140) / 280) * 70)}%`;
  const leverageValue = `${Math.round(20 - (leverageTop / 106) * 16)}x`;

  return (
    <main className={styles.page}>
      <div className={styles.device}>
        <div className={styles.header}>
          <div className={styles.brandBlock}>
            <span className={styles.brand}>PulseTrader</span>
            <span className={`${styles.label} ${styles.labelMuted}`}>Terminal Sys v2.4</span>
          </div>
          <div className={styles.priceBlock}>
            <span className={styles.label}>BTC Price</span>
            <span className={styles.priceValue}>
              70,078.0 <span className={styles.priceDelta}>+0.16%</span>
            </span>
          </div>
        </div>

        <section className={styles.heroChartContainer}>
          <div className={`${styles.floatingPanel} ${styles.assetPanel}`}>
            <span className={styles.labelBlock}>Asset Matrix</span>
            <div className={styles.assetGrid}>
              {assets.map((asset) => (
                <button
                  key={asset}
                  type="button"
                  className={`${styles.hwButton} ${activeAsset === asset ? styles.activeButton : ""}`}
                  onClick={() => setActiveAsset(asset)}
                >
                  {asset}
                </button>
              ))}
            </div>
          </div>

          <div className={`${styles.floatingPanel} ${styles.riskPanel}`}>
            <span className={styles.labelBlock}>Risk Parameters</span>
            <div className={styles.panelInsetGrid}>
              <div className={styles.metricCard}>
                <span className={`${styles.label} ${styles.compactLabel}`}>TP1</span>
                <span className={`${styles.mono} ${styles.metricPositive}`}>+4.0%</span>
              </div>
              <div className={styles.metricCard}>
                <span className={`${styles.label} ${styles.compactLabel}`}>SL1</span>
                <span className={`${styles.mono} ${styles.metricNegative}`}>-2.0%</span>
              </div>
            </div>
            <div className={styles.segmentedRow}>
              {riskPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`${styles.hwButton} ${styles.segmentButton} ${riskPreset === preset ? styles.activeButton : ""}`}
                  onClick={() => setRiskPreset(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className={`${styles.floatingPanel} ${styles.balancePanel}`}>
            <div className={styles.balanceStack}>
              <span className={styles.label}>Margin Avl.</span>
              <span className={`${styles.mono} ${styles.balancePrimary}`}>$518.68</span>
              <div className={styles.separator} />
              <span className={`${styles.label} ${styles.labelMuted}`}>Total USDC</span>
              <span className={styles.mono}>$681.92</span>
            </div>
          </div>

          <div className={`${styles.floatingPanel} ${styles.controlPanel}`}>
            <div className={styles.knobSection}>
              <span className={styles.label}>Size</span>
              <div className={styles.dialAssembly}>
                <button
                  ref={dialRef}
                  type="button"
                  className={styles.dial}
                  style={{ transform: `rotate(${dialAngle}deg)` }}
                  aria-label="Adjust position size"
                >
                  <div className={styles.dialIndicator} />
                </button>
              </div>
              <span className={`${styles.mono} ${styles.readoutStrong}`}>{sizeValue}</span>
            </div>

            <div className={styles.faderSection}>
              <span className={styles.label}>Lev</span>
              <div id="terminal-v7-fader-track" className={styles.faderTrack}>
                <button
                  id="terminal-v7-fader-knob"
                  type="button"
                  className={styles.faderKnob}
                  style={{ top: `${leverageTop}px` }}
                  aria-label="Adjust leverage"
                />
              </div>
              <span className={`${styles.mono} ${styles.readoutStrong}`}>{leverageValue}</span>
            </div>

            <div className={styles.executionSection}>
              <div className={styles.directionBlock}>
                <span className={styles.label}>Direction</span>
                <div className={styles.directionButtons}>
                  <button
                    type="button"
                    className={`${styles.directionButton} ${isLong ? styles.directionLongActive : ""}`}
                    onClick={() => setIsLong(true)}
                  >
                    LONG
                  </button>
                  <button
                    type="button"
                    className={`${styles.directionButton} ${!isLong ? styles.directionShortActive : styles.directionMuted}`}
                    onClick={() => setIsLong(false)}
                  >
                    SHORT
                  </button>
                </div>
              </div>

              <button type="button" className={styles.execButton}>
                <div className={styles.execLed} />
                {isLong ? "PLACE LONG" : "PLACE SHORT"}
              </button>
            </div>
          </div>

          <canvas ref={canvasRef} className={styles.heroCanvas} />
        </section>

        <footer className={styles.bottomNav}>
          <div className={styles.navSectionFrame}>
            <span className={styles.label}>Timeframe</span>
            <div className={styles.timeframeRow}>
              {timeframes.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`${styles.hwButton} ${styles.navButton} ${timeframe === option ? styles.activeButton : ""}`}
                  onClick={() => setTimeframe(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className={`${styles.navSectionFrame} ${styles.executionLayerFrame}`}>
            <span className={styles.label}>Execution Layer</span>
            <div className={styles.panelInset}>
              {venues.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`${styles.hwButton} ${styles.executionLayerButton} ${venue === option ? styles.activeButton : ""}`}
                  onClick={() => setVenue(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.statusSection}>
            <div className={styles.statusDot} />
            <span className={styles.statusText}>Link Active: 24ms</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
