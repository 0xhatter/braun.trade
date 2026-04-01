"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV10.module.css";

const HEADER_LCD = { label: "BNB/USD", value: "312.45" };
const LCD_STATS = [
  { label: "WIN RATE (30D)", value: "68.4%" },
  { label: "PROFIT FACTOR", value: "1.82" },
  { label: "FUNDING RATE", value: "0.0100%" },
];
const TAB_OPTIONS = ["ORDER", "POSITIONS", "HISTORY"];

function Led({ tone }) {
  return <div className={`${styles.statusLed} ${tone === "on" ? styles.ledOn : styles.ledWarn}`} aria-hidden="true" />;
}

function LcdBlock({ label, value, compact = false, alignEnd = false }) {
  return (
    <div className={`${styles.lcdBlock} ${alignEnd ? styles.alignEnd : ""}`}>
      <span className={styles.lcdLabel}>{label}</span>
      <span className={`${styles.lcdValue} ${compact ? styles.lcdValueCompact : ""}`}>{value}</span>
    </div>
  );
}

export default function PulseTraderTerminalV10() {
  const crtCanvasRef = useRef(null);
  const knobRef = useRef(null);
  const sliderContainerRef = useRef(null);
  const sliderThumbRef = useRef(null);
  const sliderFillRef = useRef(null);
  const knobDraggingRef = useRef(false);
  const sliderDraggingRef = useRef(false);
  const lastMouseYRef = useRef(0);
  const knobRotationRef = useRef(0);
  const [activeTab, setActiveTab] = useState("ORDER");
  const [knobRotation, setKnobRotation] = useState(0);
  const [sliderPercent, setSliderPercent] = useState(25);

  const positionSize = useMemo(() => {
    let value = Math.abs((knobRotation / 360) * 10) % 10;
    if (value === 0) value = 0.001;
    return value.toFixed(3);
  }, [knobRotation]);

  useEffect(() => {
    knobRotationRef.current = knobRotation;
  }, [knobRotation]);

  useEffect(() => {
    const knobNode = knobRef.current;
    if (!knobNode) return undefined;

    const handlePointerDown = (event) => {
      event.preventDefault();
      knobDraggingRef.current = true;
      lastMouseYRef.current = event.clientY;
      document.body.style.userSelect = "none";
    };

    const handlePointerMove = (event) => {
      if (!knobDraggingRef.current) return;
      const deltaY = lastMouseYRef.current - event.clientY;
      lastMouseYRef.current = event.clientY;
      setKnobRotation((current) => current + deltaY * 1.5);
    };

    const handlePointerUp = () => {
      knobDraggingRef.current = false;
      document.body.style.userSelect = "";
    };

    knobNode.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      knobNode.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      document.body.style.userSelect = "";
    };
  }, []);

  useEffect(() => {
    const sliderContainer = sliderContainerRef.current;
    const sliderThumb = sliderThumbRef.current;
    const sliderFill = sliderFillRef.current;
    if (!sliderContainer || !sliderThumb || !sliderFill) return undefined;

    const applySliderPercent = (percent) => {
      const clamped = Math.max(0, Math.min(100, percent));
      setSliderPercent(clamped);
    };

    const handlePointerDown = (event) => {
      sliderDraggingRef.current = true;
      document.body.style.userSelect = "none";
      const rect = sliderContainer.getBoundingClientRect();
      applySliderPercent(((event.clientX - rect.left) / rect.width) * 100);
    };

    const handlePointerMove = (event) => {
      if (!sliderDraggingRef.current) return;
      const rect = sliderContainer.getBoundingClientRect();
      applySliderPercent(((event.clientX - rect.left) / rect.width) * 100);
    };

    const handlePointerUp = () => {
      sliderDraggingRef.current = false;
      document.body.style.userSelect = "";
    };

    sliderThumb.addEventListener("pointerdown", handlePointerDown);
    sliderContainer.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      sliderThumb.removeEventListener("pointerdown", handlePointerDown);
      sliderContainer.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      document.body.style.userSelect = "";
    };
  }, []);

  useEffect(() => {
    const crtCanvas = crtCanvasRef.current;
    if (!crtCanvas) return undefined;

    const gl = crtCanvas.getContext("webgl");
    if (!gl) return undefined;

    const canvas2d = document.createElement("canvas");
    const ctx = canvas2d.getContext("2d");
    if (!ctx) return undefined;

    canvas2d.width = 800;
    canvas2d.height = 600;

    const resizeWebGL = () => {
      const rect = crtCanvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      crtCanvas.width = rect.width;
      crtCanvas.height = rect.height;
      gl.viewport(0, 0, crtCanvas.width, crtCanvas.height);
    };

    const vertexShaderSource = `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        vUv.y = 1.0 - vUv.y;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fragmentShaderSource = `
      precision mediump float;
      varying vec2 vUv;
      uniform sampler2D tDiffuse;
      uniform float time;

      float rand(vec2 co){
        return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
      }

      void main() {
        vec2 uv = vUv;
        vec2 cc = uv - 0.5;
        float dist = dot(cc, cc);
        uv = uv + cc * (dist * 0.15);

        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }

        float r = texture2D(tDiffuse, uv + vec2(0.0015, 0.0)).r;
        float g = texture2D(tDiffuse, uv).g;
        float b = texture2D(tDiffuse, uv - vec2(0.0015, 0.0)).b;
        vec3 color = vec3(r, g, b);

        float scanline = sin(uv.y * 800.0) * 0.04;
        color -= scanline;

        float noise = (rand(uv + mod(time, 10.0)) - 0.5) * 0.06;
        color += noise;
        color *= 1.15;

        float vignette = length(vUv - 0.5);
        color *= 1.0 - vignette * 0.5;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const compileShader = (type, source) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertexShader || !fragmentShader) return undefined;

    const program = gl.createProgram();
    if (!program) return undefined;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const positionLocation = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

    const timeLocation = gl.getUniformLocation(program, "time");

    let lastPrice = 312.45;
    const candles = [];
    for (let index = 0; index < 40; index += 1) {
      const open = lastPrice;
      const close = open + (Math.random() - 0.5) * 5;
      const high = Math.max(open, close) + Math.random() * 2;
      const low = Math.min(open, close) - Math.random() * 2;
      candles.push({ open, close, high, low });
      lastPrice = close;
    }

    const drawUi = () => {
      const width = canvas2d.width;
      const height = canvas2d.height;

      ctx.fillStyle = "#0a0b0d";
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "#1a1b1e";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < width; x += 50) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += 50) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      const chartWidth = width * 0.7;
      const orderBookX = chartWidth + 20;
      const candleWidth = (chartWidth - 40) / candles.length;
      const priceRange = 20;
      const minPrice = 300;

      candles.forEach((candle, index) => {
        const x = 20 + index * candleWidth;
        const isUp = candle.close >= candle.open;
        const color = isUp ? "#00f0b5" : "#ff4757";

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.shadowBlur = 4;
        ctx.shadowColor = color;

        const yOpen = height - ((candle.open - minPrice) / priceRange) * (height - 100) - 50;
        const yClose = height - ((candle.close - minPrice) / priceRange) * (height - 100) - 50;
        const yHigh = height - ((candle.high - minPrice) / priceRange) * (height - 100) - 50;
        const yLow = height - ((candle.low - minPrice) / priceRange) * (height - 100) - 50;

        ctx.beginPath();
        ctx.moveTo(x + candleWidth / 2, yHigh);
        ctx.lineTo(x + candleWidth / 2, yLow);
        ctx.stroke();

        ctx.fillRect(x + 2, Math.min(yOpen, yClose), candleWidth - 4, Math.max(1, Math.abs(yClose - yOpen)));
      });

      ctx.shadowBlur = 0;
      ctx.font = "14px 'Courier New', monospace";
      ctx.textAlign = "left";

      ctx.fillStyle = "#ff4757";
      for (let index = 0; index < 8; index += 1) {
        const price = (315 + index * 0.5).toFixed(2);
        const amount = (Math.random() * 10).toFixed(3);
        ctx.fillText(`${price}  ${amount}`, orderBookX, 50 + index * 25);

        ctx.globalAlpha = 0.1;
        ctx.fillRect(orderBookX, 38 + index * 25, 50 + Math.random() * 50, 16);
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 20px 'Courier New', monospace";
      ctx.fillText("314.50 USD", orderBookX, 260);

      ctx.fillStyle = "#00f0b5";
      ctx.font = "14px 'Courier New', monospace";
      for (let index = 0; index < 8; index += 1) {
        const price = (314 - index * 0.5).toFixed(2);
        const amount = (Math.random() * 10).toFixed(3);
        ctx.fillText(`${price}  ${amount}`, orderBookX, 300 + index * 25);

        ctx.globalAlpha = 0.1;
        ctx.fillRect(orderBookX, 288 + index * 25, 50 + Math.random() * 50, 16);
        ctx.globalAlpha = 1;
      }

      const time = Date.now() * 0.001;
      const cursorX = 20 + (Math.sin(time) * 0.5 + 0.5) * (chartWidth - 40);
      ctx.strokeStyle = "#333";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cursorX, 0);
      ctx.lineTo(cursorX, height);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    let frameId;
    const render = (time) => {
      drawUi();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas2d);
      gl.uniform1f(timeLocation, time * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frameId = window.requestAnimationFrame(render);
    };

    window.addEventListener("resize", resizeWebGL);
    window.setTimeout(resizeWebGL, 100);
    resizeWebGL();
    frameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resizeWebGL);
      window.cancelAnimationFrame(frameId);
      gl.deleteTexture(texture);
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.deviceChassis}>
        <header className={styles.headerDeck}>
          <div className={styles.brandPlate}>
            <div className={styles.ledArray}>
              <Led tone="on" />
              <Led tone="warn" />
            </div>
            SYS-TRD MK.II
          </div>

          <div className={styles.headerRight}>
            <LcdBlock label={HEADER_LCD.label} value={HEADER_LCD.value} compact alignEnd />
          </div>
        </header>

        <div className={styles.mainWorkspace}>
          <section className={styles.displayModule}>
            <div className={styles.screenBezel}>
              <canvas ref={crtCanvasRef} className={styles.crtCanvas} aria-label="SYS-TRD MK.II chart display" />
            </div>

            <div className={styles.lcdArray}>
              {LCD_STATS.map((item) => (
                <LcdBlock key={item.label} label={item.label} value={item.value} />
              ))}
            </div>
          </section>

          <aside className={styles.controlDeck}>
            <section className={`${styles.panelSection} ${styles.topPanelSection}`}>
              <div className={styles.mechTabs}>
                {TAB_OPTIONS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`${styles.tabButton} ${activeTab === tab ? styles.tabButtonActive : ""}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </section>

            <div className={styles.panelDivider} />

            <section className={styles.panelSection}>
              <div className={styles.sectionTitle}>POSITION SIZING</div>
              <div className={styles.knobCluster}>
                <div className={styles.knobWrapper}>
                  <div className={styles.knobCastShadow} aria-hidden="true" />
                  <div className={styles.mainKnob} aria-hidden="true" />
                  <button
                    ref={knobRef}
                    type="button"
                    className={styles.knobSpinner}
                    style={{ transform: `rotate(${knobRotation}deg)` }}
                    aria-label="Adjust position size"
                  >
                    <span className={styles.knobMark} aria-hidden="true" />
                  </button>
                </div>

                <div className={styles.digitalReadout}>
                  <span className={styles.readoutValue}>{positionSize}</span>
                  <span className={styles.readoutUnit}>BNB</span>
                </div>
              </div>
            </section>

            <div className={styles.panelDivider} />

            <section className={styles.panelSection}>
              <div className={styles.sectionTitle}>LEVERAGE MULTIPLIER</div>
              <div className={styles.sliderModule}>
                <div ref={sliderContainerRef} className={styles.sliderTrackContainer}>
                  <div className={styles.sliderTrack}>
                    <div ref={sliderFillRef} className={styles.sliderFill} style={{ width: `${sliderPercent}%` }} />
                  </div>
                  <button
                    ref={sliderThumbRef}
                    type="button"
                    className={styles.sliderThumb}
                    style={{ left: `${sliderPercent}%` }}
                    aria-label="Adjust leverage"
                  />
                </div>
                <div className={styles.sliderMarks}>
                  <span>1x</span>
                  <span>25x</span>
                  <span>50x</span>
                  <span>75x</span>
                  <span>100x</span>
                </div>
              </div>
            </section>

            <div className={styles.actionCluster}>
              <button type="button" className={styles.mechAction}>
                <div className={styles.buttonSurface}>
                  <div className={`${styles.actionLed} ${styles.actionLedGreen}`} />
                  EXECUTE LONG
                </div>
              </button>
              <button type="button" className={styles.mechAction}>
                <div className={styles.buttonSurface}>
                  <div className={`${styles.actionLed} ${styles.actionLedRed}`} />
                  EXECUTE SHORT
                </div>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
