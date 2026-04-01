"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./SystemInterface.module.css";

const matrixButtons = [
  { key: "r1c1", className: "redDot", content: <circle cx="12" cy="12" r="5" fill="currentColor" stroke="none" /> },
  { key: "r1c2", content: <polygon points="9,7 17,12 9,17" /> },
  { key: "r1c3", content: <path d="M8 6v12M16 6v12" /> },
  { key: "r1c4", content: <path d="M12 6v12M6 12h12" /> },
  { key: "r1c5", content: <path d="M6 6l12 12M18 6l-12 12" /> },
  { key: "r1c6", content: <path d="M12 7v10M8 14l4 4 4-4" /> },
  { key: "r2c1", content: <><circle cx="10" cy="14" r="3" /><path d="M13 11l3-3M14.5 13.5l3 3" /></> },
  { key: "r2c2", content: <><rect x="6" y="6" width="7" height="7" rx="1" /><rect x="13" y="13" width="5" height="5" rx="1" /></> },
  { key: "r2c3", content: <><path d="M6 12a6 6 0 1 1 6 6" /><path d="M6 12l-2-2M6 12l-2 2" /></> },
  { key: "r2c4", content: <><path d="M18 12a6 6 0 1 0-6 6" /><path d="M18 12l2-2M18 12l2 2" /></> },
  { key: "r2c5", active: true, content: <path d="M6 8h12M6 12h12M6 16h12" /> },
  { key: "r2c6", content: <path d="M8 6v12M12 6v12M16 6v12" /> },
  { key: "r3c1", content: <path d="M16 12H7m3-4-4 4 4 4" /> },
  {
    key: "r3c2",
    fillOnly: true,
    content: (
      <>
        <circle cx="12" cy="12" r="1.2" />
        <circle cx="8" cy="8" r="1.2" />
        <circle cx="16" cy="8" r="1.2" />
        <circle cx="8" cy="16" r="1.2" />
        <circle cx="16" cy="16" r="1.2" />
        <circle cx="12" cy="7" r="1.2" />
        <circle cx="12" cy="17" r="1.2" />
        <circle cx="7" cy="12" r="1.2" />
        <circle cx="17" cy="12" r="1.2" />
      </>
    ),
  },
  { key: "r3c3", content: <><path d="M8 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0" /><path d="M12 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0" /><path d="M10 12l2 4 2-4" /></> },
  { key: "r3c4", content: <><rect x="8" y="10" width="8" height="8" rx="1" /><path d="M10 10V8a2 2 0 0 1 4 0v2" /></> },
  { key: "r3c5", content: <path d="M6 13l4 4 8-8" /> },
  { key: "r3c6", content: <><rect x="8" y="14" width="8" height="4" rx="1" /><path d="M12 14v-4M10 10h4" /></> },
  { key: "r4c1", content: <path d="M17 12H7m4-4-4 4 4 4" /> },
  { key: "r4c2", content: <><circle cx="12" cy="6" r="2" /><circle cx="7" cy="15" r="2" /><circle cx="17" cy="15" r="2" /><path d="M12 8l-5 5M12 8l5 5M7 15h10" /></> },
  { key: "r4c3", content: <><rect x="7" y="5" width="10" height="14" rx="2" /><path d="M10 9h4M10 12h4M10 15h2" /></> },
  { key: "r4c4", content: <><path d="M8 15c0-4 8-4 8 0" /><path d="M14 15l2 2M14 15l-2 2" /></> },
  { key: "r4c5", content: <><path d="M7 14a3 3 0 0 1 3-3h4a3 3 0 0 1 0 6H7" /><path d="M14 11l3 3-3 3" /></> },
  { key: "r4c6", content: <><rect x="5" y="11" width="5" height="5" rx="1" /><rect x="13" y="7" width="5" height="5" rx="1" /><rect x="13" y="14" width="5" height="5" rx="1" /><path d="M10 14h3M16 12v2" /></> },
  { key: "r5c1", content: <path d="M7 8h10M7 16h10M12 5v14" /> },
  { key: "r5c2", content: <path d="M5 12c4-7 10 7 14 0" /> },
  { key: "r5c3", content: <><rect x="6" y="6" width="12" height="12" rx="1" /><path d="M9 9l6 6M15 9l-6 6" /></> },
  { key: "r5c4", active: true, content: <path d="M12 5v14M5 12h14" /> },
  { key: "r5c5", content: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="3" /></> },
  { key: "r5c6", content: <path d="M9 7l6 5-6 5" /> },
];

const codeLines = [
  ["SEQ", "A1"],
  ["MOD", "04"],
  ["ENV", "ON"],
  ["FLT", "LP"],
  ["CLK", "INT"],
  ["VCA", "LIN"],
  ["LFO", "SIN"],
  ["OUT", "M1"],
];

const modes = ["FREQ", "ENV", "SPEC", "LVL"];
const initialFaders = [20, 60, 35, 80];

function MatrixButton({ button }) {
  const className = [
    styles.btn,
    button.active ? styles.activeState : "",
    button.className === "redDot" ? styles.redDot : "",
    button.fillOnly ? styles.fillOnly : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={className} type="button" aria-label={button.key}>
      <svg viewBox="0 0 24 24">{button.content}</svg>
    </button>
  );
}

function Fader({ label, value, onChange }) {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const move = (clientY) => {
      if (!draggingRef.current || !trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const knobHeight = 14;
      const offset = clientY - rect.top - knobHeight / 2;
      const max = rect.height - knobHeight;
      const next = Math.max(0, Math.min(max, offset));
      onChange((next / max) * 100);
    };

    const handleMouseMove = (event) => move(event.clientY);
    const handleTouchMove = (event) => move(event.touches[0].clientY);
    const stopDrag = () => {
      draggingRef.current = false;
      document.body.style.userSelect = "";
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", stopDrag);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", stopDrag);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", stopDrag);
    };
  }, [onChange]);

  const startDrag = () => {
    draggingRef.current = true;
    document.body.style.userSelect = "none";
  };

  return (
    <div className={styles.faderTrackContainer}>
      <div className={styles.faderTrack} ref={trackRef}>
        <button
          type="button"
          className={styles.faderKnob}
          style={{ top: `${value}%` }}
          onMouseDown={startDrag}
          onTouchStart={startDrag}
          aria-label={`${label} fader`}
        />
      </div>
      <span className={styles.tMono}>{label}</span>
    </div>
  );
}

function SignalMonitor({ mode }) {
  const radialCanvasRef = useRef(null);
  const waveCanvasRef = useRef(null);
  const [recording, setRecording] = useState(true);
  const [elapsed, setElapsed] = useState("00:00:00:00");
  const [status, setStatus] = useState("LINK_ESTABLISHED");
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    const waveCanvas = waveCanvasRef.current;
    const radialCanvas = radialCanvasRef.current;
    if (!waveCanvas || !radialCanvas) return;

    const radialContext = radialCanvas.getContext("2d");
    const waveContext = waveCanvas.getContext("2d");
    const waveData = new Array(120).fill(0);
    let frame = 0;
    let animationFrame = 0;

    const resizeWave = () => {
      waveCanvas.width = waveCanvas.offsetWidth;
      waveCanvas.height = waveCanvas.offsetHeight;
    };

    resizeWave();
    window.addEventListener("resize", resizeWave);

    const drawRadial = () => {
      radialContext.clearRect(0, 0, 80, 80);
      const count = 48;
      const radius = 28;
      const time = Date.now() * 0.002;
      for (let index = 0; index < count; index += 1) {
        const angle = (index / count) * Math.PI * 2;
        const noise = recording ? Math.sin(index * 0.25 + time) * 5 + Math.random() * 3 : 0.5;
        radialContext.save();
        radialContext.translate(40, 40);
        radialContext.rotate(angle);
        radialContext.beginPath();
        radialContext.moveTo(0, -radius);
        radialContext.lineTo(0, -radius - noise);
        radialContext.strokeStyle = recording ? "#FF5A20" : "#2B0D06";
        radialContext.shadowColor = recording ? "rgba(255,90,32,0.5)" : "transparent";
        radialContext.shadowBlur = recording ? 4 : 0;
        radialContext.lineWidth = 1.2;
        radialContext.stroke();
        radialContext.restore();
      }
    };

    const drawWave = () => {
      const width = waveCanvas.width;
      const height = waveCanvas.height;
      waveContext.clearRect(0, 0, width, height);

      waveData.push(recording ? Math.sin(frame * 0.09) * (height / 3) + (Math.random() - 0.5) * 10 : 0);
      waveData.shift();

      for (let row = 1; row < 4; row += 1) {
        waveContext.beginPath();
        waveContext.moveTo(0, (height / 4) * row);
        waveContext.lineTo(width, (height / 4) * row);
        waveContext.strokeStyle = "rgba(255,90,32,0.08)";
        waveContext.lineWidth = 1;
        waveContext.stroke();
      }

      waveContext.beginPath();
      const step = width / (waveData.length - 1);
      waveData.forEach((point, index) => {
        const x = index * step;
        const y = height / 2 + point;
        if (index === 0) {
          waveContext.moveTo(x, y);
        } else {
          waveContext.lineTo(x, y);
        }
      });

      if (recording) {
        waveContext.save();
        waveContext.filter = "blur(3px)";
        waveContext.strokeStyle = "rgba(255,90,32,0.4)";
        waveContext.lineWidth = 5;
        waveContext.lineJoin = "round";
        waveContext.lineCap = "round";
        waveContext.stroke();
        waveContext.restore();
      }

      waveContext.strokeStyle = recording ? "#FF5A20" : "#2B0D06";
      waveContext.lineWidth = 1.5;
      waveContext.lineJoin = "round";
      waveContext.lineCap = "round";
      waveContext.shadowColor = recording ? "rgba(255,90,32,0.6)" : "transparent";
      waveContext.shadowBlur = recording ? 4 : 0;
      waveContext.stroke();
      waveContext.shadowBlur = 0;
    };

    const tick = () => {
      frame += 1;
      drawRadial();
      drawWave();

      if (recording) {
        const delta = Date.now() - startedAtRef.current;
        const pad = (value) => String(value).padStart(2, "0");
        const ms = Math.floor((delta % 1000) / 10);
        const seconds = Math.floor((delta / 1000) % 60);
        const minutes = Math.floor((delta / 60000) % 60);
        const hours = Math.floor(delta / 3600000);
        setElapsed(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(ms)}`);
      }

      animationFrame = window.requestAnimationFrame(tick);
    };

    animationFrame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resizeWave);
    };
  }, [recording]);

  useEffect(() => {
    if (recording) {
      setStatus("LINK_ESTABLISHED");
      startedAtRef.current = Date.now();
    } else {
      setStatus("IDLE // STORED");
    }
  }, [recording]);

  return (
    <div className={styles.lcdPanel}>
      <span className={styles.tLabel} style={{ marginBottom: 10, display: "block" }}>
        signal monitor
      </span>
      <div className={styles.sigCardMount}>
        <div className={[styles.sigCard, !recording ? styles.idle : ""].filter(Boolean).join(" ")}>
          <div className={styles.sigHud}>
            <div className={styles.sigRadial}>
              <div className={styles.sigRadialTrack} />
              <canvas ref={radialCanvasRef} width="80" height="80" className={styles.radialCanvas} />
              <div className={styles.sigPulse} />
              <button
                type="button"
                className={styles.sigRecBtn}
                onClick={() => setRecording((value) => !value)}
                aria-label="Toggle monitor"
              />
            </div>
          </div>
          <div className={styles.sigWaveSection}>
            <span className={styles.sigWaveLabel}>LIVE_SIGNAL // 44.1KHZ</span>
            <div className={styles.sigWaveWrap}>
              <canvas ref={waveCanvasRef} className={styles.waveCanvas} />
            </div>
          </div>
          <div className={styles.sigStatus}>
            <div className={styles.sigStatBlock}>
              <span className={styles.sigStatLabel}>ELAPSED</span>
              <span className={styles.sigStatVal}>{elapsed}</span>
            </div>
            <div className={styles.sigStatBlock}>
              <span className={styles.sigStatLabel}>CH</span>
              <span className={`${styles.sigStatVal} ${styles.sigStatSm}`}>{status}</span>
            </div>
            <div className={styles.sigStatBlock}>
              <span className={styles.sigStatLabel}>FREQ</span>
              <span className={`${styles.sigStatVal} ${styles.sigStatSm}`}>
                {mode === "SPEC" ? "5.2 kHz" : mode === "ENV" ? "ATTK 12" : mode === "LVL" ? "-12 dB" : "440.0 "}
                <span className={styles.smallHz}>{mode === "ENV" ? "" : mode === "LVL" ? "" : "Hz"}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PowerToggle() {
  const [on, setOn] = useState(false);

  return (
    <button
      type="button"
      className={[styles.powerToggle, on ? styles.powerToggleOn : ""].filter(Boolean).join(" ")}
      onClick={() => setOn((value) => !value)}
      aria-pressed={on}
      aria-label="Power toggle"
    >
      <div className={styles.powerToggleTrack} />
      <div className={styles.powerToggleKnob} />
    </button>
  );
}

export default function SystemInterface() {
  const [faders, setFaders] = useState(initialFaders);
  const [mode, setMode] = useState("FREQ");
  const [dialAngle, setDialAngle] = useState(-45);
  const draggingDialRef = useRef(false);
  const lastPointRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (event) => {
      if (!draggingDialRef.current) return;
      const point = "touches" in event ? event.touches[0] : event;
      const dx = point.clientX - lastPointRef.current.x;
      const dy = point.clientY - lastPointRef.current.y;
      lastPointRef.current = { x: point.clientX, y: point.clientY };
      setDialAngle((current) => Math.max(-150, Math.min(150, current + dx * 0.8 - dy * 0.4)));
    };

    const stopDrag = () => {
      draggingDialRef.current = false;
      document.body.style.userSelect = "";
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("touchmove", handleMove, { passive: true });
    window.addEventListener("touchend", stopDrag);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", stopDrag);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", stopDrag);
    };
  }, []);

  const startDialDrag = (event) => {
    const point = "touches" in event ? event.touches[0] : event;
    draggingDialRef.current = true;
    lastPointRef.current = { x: point.clientX, y: point.clientY };
    document.body.style.userSelect = "none";
  };

  const displayedFrequency = useMemo(() => (440 + Math.round(dialAngle * 0.6) / 10).toFixed(1), [dialAngle]);
  const displayedAmplitude = useMemo(() => Math.round((faders[1] - 72) / 3), [faders]);

  return (
    <main className={styles.page}>
      <div className={styles.device}>
        <div className={`${styles.screw} ${styles.tl}`} />
        <div className={`${styles.screw} ${styles.tr}`} />
        <div className={`${styles.screw} ${styles.bl}`} />
        <div className={`${styles.screw} ${styles.br}`} />

        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.tBrand}>System 45</span>
            <span className={styles.tModel}>Control Logic Unit / Mod. 8</span>
          </div>
          <div className={styles.headerRight}>
            <div>
              <div className={styles.tLabel}>power</div>
              <div className={`${styles.tModel} ${styles.powerValue}`}>220v / 50hz</div>
            </div>
            <div>
              <div className={styles.tLabel}>status</div>
              <div className={`${styles.tModel} ${styles.onlineValue}`}>online</div>
            </div>
          </div>
        </header>

        <section className={styles.mainInterface}>
          <div className={styles.matrixSection}>
            <span className={styles.tLabel}>command matrix</span>
            <div className={styles.matrixGrid}>
              {matrixButtons.map((button) => (
                <MatrixButton key={button.key} button={button} />
              ))}
            </div>
          </div>

          <div className={styles.dataSection}>
            <div className={styles.displayCluster}>
              <div className={styles.displayModule}>
                <span className={styles.tLabel}>frequency</span>
                <div className={styles.valueGroup}>
                  <span className={styles.tValue}>{displayedFrequency}</span>
                  <span className={styles.valueUnit}>hz</span>
                </div>
              </div>
              <div className={styles.displayModule}>
                <span className={styles.tLabel}>amplitude</span>
                <div className={styles.valueGroup}>
                  <span className={styles.tValue}>{displayedAmplitude}</span>
                  <span className={styles.valueUnit}>db</span>
                </div>
              </div>
            </div>

            <div>
              <span className={styles.tLabel}>channel mix</span>
              <div className={styles.faderGroup}>
                {faders.map((value, index) => (
                  <Fader
                    key={`CH${index + 1}`}
                    label={`CH${index + 1}`}
                    value={value}
                    onChange={(next) =>
                      setFaders((current) => current.map((item, itemIndex) => (itemIndex === index ? next : item)))
                    }
                  />
                ))}
              </div>
            </div>

            <div className={styles.systemCodes}>
              {codeLines.map(([label, value]) => (
                <div key={label} className={styles.codeLine}>
                  <span className={styles.tMono}>{label}</span>
                  <span className={styles.tMono}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          <aside className={styles.masterSection}>
            <div className={styles.masterTop}>
              <div className={styles.dialContainer}>
                <span className={styles.tLabel}>master volume</span>
                <div className={styles.dialAssembly}>
                  <div className={styles.dialMoat}>
                    <button
                      type="button"
                      className={styles.dial}
                      style={{ transform: `rotate(${dialAngle}deg)` }}
                      onMouseDown={startDialDrag}
                      onTouchStart={startDialDrag}
                      onWheel={(event) => {
                        event.preventDefault();
                        setDialAngle((current) => Math.max(-150, Math.min(150, current - event.deltaY * 0.3)));
                      }}
                      aria-label="Master volume"
                    >
                      <div className={styles.dialIndicator} />
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.paramModule}>
                <span className={styles.tLabel}>param</span>
                <span className={styles.paramValue}>P-08</span>
              </div>
            </div>

            <div className={styles.masterBottom}>
              <div className={styles.powerCluster}>
                <span className={styles.tLabel}>power</span>
                <PowerToggle />
              </div>
              <div className={styles.execCluster}>
                <span className={styles.tLabel}>exec</span>
                <button type="button" className={styles.bigRecordBtn} aria-label="Execute">
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="6" />
                  </svg>
                </button>
              </div>
              <span className={styles.verticalModel}>TGR-SERIES</span>
            </div>
          </aside>

          <div className={styles.lcdWrapper}>
            <SignalMonitor mode={mode} />
            <div className={styles.lcdControls}>
              {modes.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={[styles.lcdBtn, mode === item ? styles.activeLcd : ""].filter(Boolean).join(" ")}
                  onClick={() => setMode(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
