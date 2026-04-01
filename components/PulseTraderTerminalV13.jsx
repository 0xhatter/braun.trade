"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV13.module.css";

const INITIAL_ELAPSED_SECONDS = 12 * 60 + 10;
const KNOB_MIN = -135;
const KNOB_MAX = 135;
const KNOB_TICKS = Array.from({ length: 8 }, (_, index) => KNOB_MIN + (index * (KNOB_MAX - KNOB_MIN)) / 7);

function formatClock(date) {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatTimecode(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function SkipIcon({ reverse = false }) {
  return (
    <span className={`${styles.iconSkip} ${reverse ? styles.iconSkipReverse : ""}`} aria-hidden="true">
      <span />
      <span />
    </span>
  );
}

function HardwareButton({ children, pressed, onPointerDown, onPointerUp, onPointerLeave, className = "", ...props }) {
  return (
    <button
      type="button"
      className={[styles.hardwareButton, className, pressed ? styles.hardwareButtonPressed : ""].filter(Boolean).join(" ")}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      {...props}
    >
      {children}
    </button>
  );
}

export default function PulseTraderTerminalV13() {
  const materialNoiseRef = useRef(null);
  const crtNoiseRef = useRef(null);
  const waveformRef = useRef(null);
  const knobTrackRef = useRef(null);
  const [clock, setClock] = useState("04:35 PM");
  const [elapsedSeconds, setElapsedSeconds] = useState(INITIAL_ELAPSED_SECONDS);
  const [isPlaying, setIsPlaying] = useState(true);
  const [knobAngle, setKnobAngle] = useState(KNOB_MIN);
  const [nextPressed, setNextPressed] = useState(false);
  const [prevPressed, setPrevPressed] = useState(false);

  const timecode = useMemo(() => formatTimecode(elapsedSeconds), [elapsedSeconds]);

  useEffect(() => {
    setClock(formatClock(new Date()));

    const timer = window.setInterval(() => {
      setClock(formatClock(new Date()));
      setElapsedSeconds((current) => (isPlaying ? current + 1 : current));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    const canvas = materialNoiseRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.scale(dpr, dpr);

      const imageData = context.createImageData(rect.width, rect.height);
      for (let index = 0; index < imageData.data.length; index += 4) {
        const tone = Math.random() * 255;
        imageData.data[index] = tone;
        imageData.data[index + 1] = tone;
        imageData.data[index + 2] = tone;
        imageData.data[index + 3] = 255;
      }
      context.putImageData(imageData, 0, 0);
    };

    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);

  useEffect(() => {
    const canvas = crtNoiseRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    let frameId = 0;
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.scale(dpr, dpr);
    };

    const render = (time) => {
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "rgba(0, 0, 0, 0.08)";
      context.fillRect(0, 0, width, height);

      for (let row = 0; row < height; row += 2) {
        const alpha = 0.025 + Math.sin((row + time * 0.08) * 0.22) * 0.01;
        context.fillStyle = `rgba(255,255,255,${Math.max(alpha, 0.008)})`;
        context.fillRect(0, row, width, 1);
      }

      const noiseCount = Math.floor((width * height) / 140);
      for (let index = 0; index < noiseCount; index += 1) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const alpha = 0.015 + Math.random() * 0.05;
        context.fillStyle = `rgba(255,255,255,${alpha})`;
        context.fillRect(x, y, 1, 1);
      }

      const vignette = context.createRadialGradient(width / 2, height / 2, width * 0.1, width / 2, height / 2, width * 0.8);
      vignette.addColorStop(0, "rgba(255,255,255,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.42)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, width, height);

      frameId = window.requestAnimationFrame(render);
    };

    resize();
    frameId = window.requestAnimationFrame(render);
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const canvas = waveformRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    let frameId = 0;
    const dpr = window.devicePixelRatio || 1;
    const bars = 40;
    const barWidth = 2;
    const gap = 4;
    let phase = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.scale(dpr, dpr);
    };

    const draw = () => {
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      context.clearRect(0, 0, width, height);

      const totalWidth = bars * barWidth + (bars - 1) * gap;
      const startX = (width - totalWidth) / 2;
      const centerY = height / 2;

      const glow = context.createRadialGradient(width / 2, centerY, 8, width / 2, centerY, width * 0.3);
      glow.addColorStop(0, "rgba(255,255,255,0.08)");
      glow.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      context.fillStyle = "#f5f5f5";

      for (let index = 0; index < bars; index += 1) {
        const normalized = index / (bars - 1);
        const envelope = 0.32 + Math.sin(normalized * Math.PI) * 0.68;
        const motion = Math.abs(Math.sin(index * 0.47 + phase) * Math.cos(index * 0.28 - phase * 1.2));
        const amplitude = isPlaying ? 6 + motion * 44 * envelope : 5;
        const x = startX + index * (barWidth + gap);

        context.fillRect(x, centerY - amplitude, barWidth, amplitude);
        context.fillRect(x, centerY + 1, barWidth, amplitude * 0.8);
      }

      const progressX = startX + bars * 0.4 * (barWidth + gap);
      context.fillStyle = "#ea3323";
      context.fillRect(progressX, centerY - 50, 2, 100);
      context.beginPath();
      context.arc(progressX + 1, centerY - 50, 3, 0, Math.PI * 2);
      context.fill();

      if (isPlaying) phase += 0.05;
      frameId = window.requestAnimationFrame(draw);
    };

    resize();
    frameId = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, [isPlaying]);

  useEffect(() => {
    const track = knobTrackRef.current;
    if (!track) return undefined;

    let dragging = false;

    const calculateAngle = (event) => {
      const rect = track.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const point = "touches" in event ? event.touches[0] : event;
      const x = point.clientX - centerX;
      const y = point.clientY - centerY;
      let angle = (Math.atan2(y, x) * 180) / Math.PI + 90;

      while (angle <= -180) angle += 360;
      while (angle > 180) angle -= 360;

      return Math.max(KNOB_MIN, Math.min(KNOB_MAX, angle));
    };

    const handleMove = (event) => {
      if (!dragging) return;
      event.preventDefault();
      setKnobAngle(calculateAngle(event));
    };

    const handleUp = () => {
      dragging = false;
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };

    const handleDown = (event) => {
      dragging = true;
      setKnobAngle(calculateAngle(event));
      document.body.style.userSelect = "none";
      document.body.style.cursor = "grabbing";
      event.preventDefault();
    };

    track.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", handleUp);

    return () => {
      track.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, []);

  return (
    <main className={styles.page}>
      <section className={styles.deviceWrapper}>
        <canvas ref={materialNoiseRef} className={styles.materialNoiseCanvas} aria-hidden="true" />

        <div className={styles.screenBezel}>
          <div className={styles.screenDisplay}>
            <canvas ref={crtNoiseRef} className={styles.crtNoiseCanvas} aria-hidden="true" />

            <div className={styles.screenContent}>
              <header className={styles.statusBar}>
                <div>{clock}</div>
                <div className={styles.statusCenter}>
                  <span className={styles.recordDot} />
                  <span>PLAYING</span>
                </div>
                <svg className={styles.signalIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                  <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                  <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                  <line x1="12" y1="20" x2="12.01" y2="20" />
                </svg>
              </header>

              <div className={styles.visualizerContainer}>
                <canvas ref={waveformRef} className={styles.waveformCanvas} aria-hidden="true" />
                <div className={styles.visualizerShadow} aria-hidden="true" />
              </div>

              <div className={styles.timecodeDisplay}>{timecode}</div>
            </div>
          </div>
        </div>

        <div className={styles.midSection}>
          <div className={styles.batteryPill}>
            <span className={styles.batteryIcon} aria-hidden="true">
              <span className={styles.batteryLevel} />
            </span>
            <span>89%</span>
          </div>
          <div className={styles.speakerGrill} aria-hidden="true" />
        </div>

        <div className={styles.controlsGrid}>
          <div className={styles.hardwareBlock}>
            <HardwareButton
              pressed={isPlaying}
              onClick={() => setIsPlaying((current) => !current)}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? "Pause playback" : "Start playback"}
            >
              <span className={styles.buttonIndent} aria-hidden="true">
                <span className={styles.iconPlay} />
              </span>
            </HardwareButton>
          </div>

          <div className={`${styles.hardwareBlock} ${styles.knobContainer}`}>
            <div ref={knobTrackRef} className={styles.knobTrack} role="slider" aria-label="Playback scrub dial" aria-valuemin={KNOB_MIN} aria-valuemax={KNOB_MAX} aria-valuenow={Math.round(knobAngle)} tabIndex={0}>
              <div className={styles.knobTicks} aria-hidden="true">
                {KNOB_TICKS.map((tick) => (
                  <span key={tick} className={styles.knobTick} style={{ transform: `translate(-50%, -50%) rotate(${tick}deg) translateY(-46px)` }} />
                ))}
              </div>
              <div className={styles.knobRotor} style={{ transform: `rotate(${knobAngle}deg)` }}>
                <span className={styles.knobIndicator} />
              </div>
              <div className={styles.knobStationaryLight} aria-hidden="true" />
            </div>
          </div>

          <div className={styles.hardwareBlockStacked}>
            <HardwareButton
              pressed={nextPressed}
              onPointerDown={() => setNextPressed(true)}
              onPointerUp={() => setNextPressed(false)}
              onPointerLeave={() => setNextPressed(false)}
              aria-label="Next track"
            >
              <SkipIcon />
            </HardwareButton>
            <HardwareButton
              pressed={prevPressed}
              onPointerDown={() => setPrevPressed(true)}
              onPointerUp={() => setPrevPressed(false)}
              onPointerLeave={() => setPrevPressed(false)}
              aria-label="Previous track"
            >
              <SkipIcon reverse />
            </HardwareButton>
          </div>
        </div>
      </section>
    </main>
  );
}
