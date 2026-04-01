"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV9.module.css";

const ORDER_BOOK = {
  sell: [
    { price: "315.10", size: "45.2", total: "14.2k" },
    { price: "315.05", size: "12.0", total: "3.7k" },
    { price: "314.90", size: "105.5", total: "33.2k" },
    { price: "314.80", size: "8.4", total: "2.6k" },
    { price: "314.65", size: "64.1", total: "20.1k" },
  ],
  buy: [
    { price: "314.40", size: "22.1", total: "6.9k" },
    { price: "314.35", size: "5.0", total: "1.5k" },
    { price: "314.20", size: "88.3", total: "27.7k" },
    { price: "314.15", size: "14.6", total: "4.5k" },
    { price: "314.00", size: "150.0", total: "47.1k" },
  ],
};

const HEADER_GROUPS = [
  { label: "SYMBOL", value: "BNB/USD", tone: "neutral" },
  { label: "LAST PRICE", value: "314.52", tone: "up" },
  { label: "24H CHANGE", value: "+2.4%", tone: "up" },
  { label: "24H VOL", value: "1.2M", tone: "default" },
];

const HARDWARE_ROWS = [
  { label: "AVBL BAL", value: "$12,450.00" },
  { label: "MARGIN", value: "CROSS" },
  { label: "EST. LIQ", value: "--", divider: true },
];

const KNOB_START_ANGLE = -135;
const KNOB_END_ANGLE = 135;
const KNOB_NUM_TICKS = 21;
const KNOB_RANGE = KNOB_END_ANGLE - KNOB_START_ANGLE;
const MAX_BALANCE = 12450;

function Screw({ className }) {
  return <div className={`${styles.screw} ${className}`} aria-hidden="true" />;
}

function DataGroup({ label, value, tone = "default", alignEnd = false, compact = false }) {
  const toneClass =
    tone === "up" ? styles.dataValueUp : tone === "down" ? styles.dataValueDown : tone === "neutral" ? styles.dataValueNeutral : "";

  return (
    <div className={`${styles.dataGroup} ${alignEnd ? styles.alignEnd : ""}`}>
      <span className={styles.dataLabel}>{label}</span>
      <span className={`${styles.dataValue} ${toneClass} ${compact ? styles.compactValue : ""}`}>{value}</span>
    </div>
  );
}

function OrderBookRow({ side, price, size, total }) {
  return (
    <div className={`${styles.orderBookRow} ${side === "sell" ? styles.sellRow : styles.buyRow}`}>
      <span className={styles.price}>{price}</span>
      <span className={styles.size}>{size}</span>
      <span className={styles.total}>{total}</span>
    </div>
  );
}

function HardwareRow({ label, value, divider = false }) {
  return (
    <div className={`${styles.hardwareRow} ${divider ? styles.hardwareDividerRow : ""}`}>
      <span className={styles.hardwareLabel}>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function MechanicalButton({ label, tone }) {
  return (
    <button type="button" className={`${styles.mechanicalButton} ${tone === "buy" ? styles.buyButton : styles.sellButton}`}>
      <div className={styles.buttonLed} aria-hidden="true" />
      {label}
    </button>
  );
}

export default function PulseTraderTerminalV9() {
  const knobId = useId();
  const [sliderPercent, setSliderPercent] = useState(25);
  const [currentAngle, setCurrentAngle] = useState(0);
  const knobContainerRef = useRef(null);
  const crtCanvasRef = useRef(null);
  const chartCanvasRef = useRef(null);
  const dragActiveRef = useRef(false);
  const currentAngleRef = useRef(0);

  const ticks = useMemo(() => {
    return Array.from({ length: KNOB_NUM_TICKS }, (_, index) => {
      const angle = KNOB_START_ANGLE + (KNOB_RANGE / (KNOB_NUM_TICKS - 1)) * index;
      const radians = (angle * Math.PI) / 180;
      const radius = 60;
      const x = 70 + radius * Math.sin(radians);
      const y = 70 - radius * Math.cos(radians);

      return { angle, x, y };
    });
  }, []);

  const leverage = useMemo(() => {
    let pct = (currentAngle - KNOB_START_ANGLE) / KNOB_RANGE;
    pct = Math.max(0, Math.min(1, pct));
    let value = Math.round(pct * 20);
    if (value === 0) value = 1;
    return value;
  }, [currentAngle]);

  const activeTickIndex = Math.round(((currentAngle - KNOB_START_ANGLE) / KNOB_RANGE) * (KNOB_NUM_TICKS - 1));
  const sizeDisplay = useMemo(() => {
    const usd = MAX_BALANCE * (sliderPercent / 100);
    return usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }, [sliderPercent]);

  useEffect(() => {
    currentAngleRef.current = currentAngle;
  }, [currentAngle]);

  useEffect(() => {
    const updateAngleFromPointer = (clientX, clientY) => {
      const container = knobContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const x = clientX - centerX;
      const y = clientY - centerY;

      let nextAngle = (Math.atan2(y, x) * 180) / Math.PI + 90;
      if (nextAngle > 180) nextAngle -= 360;
      if (nextAngle < -180) nextAngle += 360;

      if (currentAngleRef.current > 90 && nextAngle < -90) nextAngle = KNOB_END_ANGLE;
      if (currentAngleRef.current < -90 && nextAngle > 90) nextAngle = KNOB_START_ANGLE;

      setCurrentAngle(Math.max(KNOB_START_ANGLE, Math.min(KNOB_END_ANGLE, nextAngle)));
    };

    const handlePointerMove = (event) => {
      if (!dragActiveRef.current) return;
      updateAngleFromPointer(event.clientX, event.clientY);
    };

    const handlePointerUp = () => {
      dragActiveRef.current = false;
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    const knobNode = document.getElementById(knobId);
    if (!knobNode) return undefined;

    const handlePointerDown = (event) => {
      event.preventDefault();
      dragActiveRef.current = true;
      document.body.style.userSelect = "none";
      updateAngleFromPointer(event.clientX, event.clientY);
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    };

    knobNode.addEventListener("pointerdown", handlePointerDown);

    return () => {
      knobNode.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      document.body.style.userSelect = "";
    };
  }, [knobId]);

  useEffect(() => {
    const canvas = crtCanvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl");
    if (!gl) return undefined;

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      canvas.width = rect.width;
      canvas.height = rect.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const vertexShaderSource = `
      attribute vec4 aVertexPosition;
      varying vec2 vUv;
      void main() {
        vUv = aVertexPosition.xy * 0.5 + 0.5;
        gl_Position = aVertexPosition;
      }
    `;

    const fragmentShaderSource = `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uResolution;

      float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
      }

      void main() {
        vec2 uv = vUv;
        vec2 curve = uv - 0.5;
        float dist = dot(curve, curve);
        uv += curve * dist * 0.15;

        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }

        float scanline = sin(uv.y * uResolution.y * 1.5) * 0.04;
        float scanBar = sin(uv.y * 10.0 - uTime * 2.0) * 0.02;
        float noise = random(uv * uResolution + uTime) * 0.05;

        vec3 color = vec3(0.01, 0.03, 0.02);
        color += vec3(noise);
        color -= vec3(scanline);
        color += vec3(scanBar, scanBar * 1.2, scanBar);

        float vignette = uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
        vignette = clamp(pow(16.0 * vignette, 0.25), 0.0, 1.0);
        color *= vignette;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const createShader = (type, source) => {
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

    const vertexShader = createShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertexShader || !fragmentShader) return undefined;

    const program = gl.createProgram();
    if (!program) return undefined;

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return undefined;
    }

    gl.useProgram(program);

    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, "aVertexPosition");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const timeLocation = gl.getUniformLocation(program, "uTime");
    const resolutionLocation = gl.getUniformLocation(program, "uResolution");

    let frameId;
    const start = performance.now();

    const render = (now) => {
      gl.uniform1f(timeLocation, (now - start) / 1000);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frameId = window.requestAnimationFrame(render);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    frameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.cancelAnimationFrame(frameId);
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    const drawChart = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.scale(dpr, dpr);

      const width = rect.width;
      const height = rect.height;

      context.clearRect(0, 0, width, height);
      context.strokeStyle = "rgba(0, 255, 213, 0.05)";
      context.lineWidth = 1;

      for (let x = 0; x < width; x += 40) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.stroke();
      }

      for (let y = 0; y < height; y += 40) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
      }

      const candles = [];
      let currentPrice = height / 2;
      const candleWidth = 8;
      const gap = 6;
      const count = Math.floor(width / 14);
      let seed = 12345;

      const seededRandom = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      };

      for (let index = 0; index < count; index += 1) {
        const open = currentPrice;
        const close = currentPrice + (seededRandom() * 40 - 18);
        const high = Math.min(open, close) - seededRandom() * 20;
        const low = Math.max(open, close) + seededRandom() * 20;

        candles.push({ open, close, high, low });
        currentPrice = close;
      }

      let x = width - count * (candleWidth + gap);
      context.shadowBlur = 4;

      candles.forEach((candle) => {
        const isUp = candle.close < candle.open;
        const color = isUp ? "#33ff77" : "#ff3344";

        context.fillStyle = color;
        context.strokeStyle = color;
        context.shadowColor = isUp ? "rgba(51, 255, 119, 0.5)" : "rgba(255, 51, 68, 0.5)";

        context.beginPath();
        context.moveTo(x + candleWidth / 2, candle.high);
        context.lineTo(x + candleWidth / 2, candle.low);
        context.stroke();

        const bodyY = Math.min(candle.open, candle.close);
        const bodyHeight = Math.abs(candle.close - candle.open);
        context.fillRect(x, bodyY, candleWidth, Math.max(1, bodyHeight));

        x += candleWidth + gap;
      });

      context.shadowBlur = 0;
      const lastCandle = candles[candles.length - 1];
      context.strokeStyle = "rgba(0, 255, 213, 0.4)";
      context.setLineDash([4, 4]);
      context.beginPath();
      context.moveTo(0, lastCandle.close);
      context.lineTo(width, lastCandle.close);
      context.stroke();
      context.setLineDash([]);
    };

    drawChart();
    window.addEventListener("resize", drawChart);
    const timeoutId = window.setTimeout(drawChart, 50);

    return () => {
      window.removeEventListener("resize", drawChart);
      window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.terminalMachine}>
        <Screw className={styles.topLeft} />
        <Screw className={styles.topRight} />
        <Screw className={styles.bottomLeft} />
        <Screw className={styles.bottomRight} />

        <section className={styles.displayModule}>
          <div className={styles.screenGlass}>
            <canvas ref={crtCanvasRef} className={styles.crtShader} aria-hidden="true" />

            <div className={styles.screenContent}>
              <div className={styles.dataHeader}>
                {HEADER_GROUPS.map((group) => (
                  <DataGroup key={group.label} {...group} />
                ))}
                <DataGroup label="STATUS" value="[ ONLINE ]" alignEnd compact />
              </div>

              <div className={styles.chartArea}>
                <canvas ref={chartCanvasRef} className={styles.chartCanvas} aria-label="Trading chart" />
              </div>

              <div className={styles.orderBook}>
                <span className={styles.orderBookTitle}>ORDER BOOK</span>
                {ORDER_BOOK.sell.map((row) => (
                  <OrderBookRow key={`sell-${row.price}`} side="sell" {...row} />
                ))}
                <div className={styles.orderBookMid}>314.52</div>
                {ORDER_BOOK.buy.map((row) => (
                  <OrderBookRow key={`buy-${row.price}`} side="buy" {...row} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <aside className={`${styles.controlPanel} ${styles.panelBezel}`}>
          <div className={styles.hardwareDisplay}>
            {HARDWARE_ROWS.map((row) => (
              <HardwareRow key={row.label} {...row} />
            ))}
          </div>

          <div className={styles.separator} aria-hidden="true" />

          <div className={styles.knobSection}>
            <div className={styles.etchedLabel}>LEVERAGE MULTIPLIER</div>
            <div ref={knobContainerRef} className={styles.knobContainer}>
              <div className={styles.knobTicks} aria-hidden="true">
                {ticks.map((tick, index) => (
                  <span
                    key={tick.angle}
                    className={`${styles.tick} ${index <= activeTickIndex ? styles.tickActive : ""}`}
                    style={{ left: `${tick.x}px`, top: `${tick.y}px` }}
                  />
                ))}
              </div>

              <button
                id={knobId}
                type="button"
                className={styles.knobRotator}
                style={{ transform: `rotate(${currentAngle}deg)` }}
                aria-label="Adjust leverage"
              >
                <span className={styles.knobIndicator} aria-hidden="true" />
              </button>
              <div className={styles.knobLighting} aria-hidden="true" />
            </div>
            <div className={styles.leverageValueDisplay}>{leverage}x</div>
          </div>

          <div className={styles.recessedArea}>
            <div className={styles.etchedLabel}>POSITION SIZE (USD)</div>
            <div className={styles.sliderGroup}>
              <div className={styles.hardwareSlider}>
                <div className={styles.sliderTrackContainer}>
                  <div className={styles.sliderTrackFill} style={{ width: `${sliderPercent}%` }} />
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderPercent}
                  className={styles.rangeInput}
                  onChange={(event) => setSliderPercent(Number(event.target.value))}
                  aria-label="Adjust position size"
                />
              </div>
              <div className={styles.sliderLabels}>
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>MAX</span>
              </div>
            </div>
            <div className={styles.volumeReadout}>
              VOL: <span className={styles.volumeValue}>${sizeDisplay}</span>
            </div>
          </div>

          <div className={styles.actionButtons}>
            <MechanicalButton label="BUY / LONG" tone="buy" />
            <MechanicalButton label="SELL / SHORT" tone="sell" />
          </div>
        </aside>
      </div>
    </main>
  );
}
