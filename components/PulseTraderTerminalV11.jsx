"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./PulseTraderTerminalV11.module.css";

const SELL_ROWS = Array.from({ length: 12 }, (_, index) => ({
  price: (612.5 + index * 0.23).toFixed(2),
  size: (2.1 + ((index * 1.37) % 7.6)).toFixed(3),
}));

const BUY_ROWS = Array.from({ length: 12 }, (_, index) => ({
  price: (612.4 - index * 0.21).toFixed(2),
  size: (1.9 + ((index * 1.18) % 7.1)).toFixed(3),
}));

const CANDLES = [
  [true, 46, 64, 24],
  [false, 34, 57, 28],
  [true, 58, 81, 33],
  [false, 42, 66, 30],
  [true, 72, 96, 44],
  [true, 49, 70, 48],
  [false, 38, 61, 42],
  [true, 65, 92, 53],
  [false, 44, 69, 56],
  [true, 55, 86, 59],
  [true, 40, 62, 68],
  [false, 52, 84, 61],
  [true, 74, 102, 72],
  [false, 43, 73, 80],
  [true, 60, 88, 84],
  [true, 68, 97, 92],
  [false, 36, 60, 100],
  [true, 58, 79, 103],
  [false, 46, 68, 110],
  [true, 63, 91, 112],
  [true, 50, 74, 118],
  [false, 41, 66, 123],
  [true, 57, 82, 126],
  [false, 45, 70, 131],
  [true, 66, 95, 136],
  [false, 38, 58, 142],
  [true, 54, 77, 147],
  [true, 61, 89, 151],
  [false, 43, 64, 155],
  [true, 58, 84, 160],
  [false, 35, 56, 168],
  [true, 48, 73, 171],
  [true, 64, 92, 176],
  [false, 40, 63, 180],
  [true, 56, 85, 184],
  [true, 69, 98, 188],
];

const NUMPAD_VALUES = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "C", "0", "MAX"];

function Screw({ className }) {
  return <div className={`${styles.screw} ${className}`} aria-hidden="true" />;
}

function Toggle({ label, active, onToggle }) {
  return (
    <div className={styles.toggleWrapper}>
      <button type="button" className={`${styles.hardwareToggle} ${active ? styles.toggleActive : ""}`} onClick={onToggle} aria-label={label}>
        <span className={styles.toggleThumb} />
      </button>
      <div className={styles.toggleLabel}>{label}</div>
    </div>
  );
}

export default function PulseTraderTerminalV11() {
  const knobRef = useRef(null);
  const noiseCanvasRef = useRef(null);
  const [modeActive, setModeActive] = useState(true);
  const [dataActive, setDataActive] = useState(false);
  const [amount, setAmount] = useState("");
  const [currentAngle, setCurrentAngle] = useState(-135);
  const dragActiveRef = useRef(false);
  const startYRef = useRef(0);

  const leverage = useMemo(() => {
    const normalized = (currentAngle + 135) / 270;
    return Math.max(1, Math.round(normalized * 100));
  }, [currentAngle]);

  useEffect(() => {
    const knobNode = knobRef.current;
    if (!knobNode) return undefined;

    const handlePointerDown = (event) => {
      dragActiveRef.current = true;
      startYRef.current = event.clientY;
      document.body.style.cursor = "grabbing";
      document.body.style.userSelect = "none";
    };

    const handlePointerMove = (event) => {
      if (!dragActiveRef.current) return;
      const deltaY = startYRef.current - event.clientY;
      startYRef.current = event.clientY;
      setCurrentAngle((angle) => Math.max(-135, Math.min(135, angle + deltaY * 1.5)));
    };

    const handlePointerUp = () => {
      dragActiveRef.current = false;
      document.body.style.cursor = "default";
      document.body.style.userSelect = "";
    };

    knobNode.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      knobNode.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      document.body.style.cursor = "default";
      document.body.style.userSelect = "";
    };
  }, []);

  useEffect(() => {
    const canvas = noiseCanvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl");
    if (!gl) return undefined;

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      }
    };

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

    const vertexShader = compileShader(
      gl.VERTEX_SHADER,
      "attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }"
    );
    const fragmentShader = compileShader(
      gl.FRAGMENT_SHADER,
      `
        precision highp float;
        uniform vec2 resolution;
        uniform float time;
        float rand(vec2 co){ return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453); }

        void main() {
          vec2 uv = gl_FragCoord.xy / resolution.xy;
          vec2 curve = uv * 2.0 - 1.0;
          vec2 offset = abs(curve.yx) / vec2(5.0, 4.0);
          curve = curve + curve * offset * offset;
          curve = curve * 0.5 + 0.5;

          if(curve.x < 0.0 || curve.x > 1.0 || curve.y < 0.0 || curve.y > 1.0) {
            gl_FragColor = vec4(0.0, 0.0, 0.0, 0.9);
            return;
          }

          float noise = (rand(curve * time) - 0.5) * 0.15;
          float scanline = sin(curve.y * resolution.y * 1.5) * 0.04;
          float vig = length(curve - 0.5) * 2.0;
          float vignette = smoothstep(1.5, 0.4, vig);

          vec3 color = vec3(0.0);
          color += noise;
          color -= scanline;

          float alpha = 0.2 + (1.0 - vignette) * 0.6;
          gl_FragColor = vec4(color, alpha);
        }
      `
    );

    if (!vertexShader || !fragmentShader) return undefined;

    const program = gl.createProgram();
    if (!program) return undefined;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const resolutionLocation = gl.getUniformLocation(program, "resolution");
    const timeLocation = gl.getUniformLocation(program, "time");

    let frameId;
    const render = (time) => {
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform1f(timeLocation, time * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frameId = window.requestAnimationFrame(render);
    };

    window.addEventListener("resize", resize);
    resize();
    frameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(frameId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  const handleNumpadPress = (value) => {
    if (value === "C") {
      setAmount("");
      return;
    }
    if (value === "MAX") {
      setAmount("232.66");
      return;
    }
    setAmount((current) => (current.length < 8 ? current + value : current));
  };

  return (
    <main className={styles.page}>
      <div className={styles.terminalConsole}>
        <Screw className={styles.tl} />
        <Screw className={styles.tr} />
        <Screw className={styles.bl} />
        <Screw className={styles.br} />

        <section className={styles.crtHousing}>
          <div className={styles.crtScreenBezel}>
            <div className={styles.crtContent}>
              <div className={styles.crtHeader}>
                <div>
                  <div className={styles.ticker}>BNB/USD [PRO]</div>
                  <div className={styles.subTicker}>BINANCE FUTURES</div>
                </div>
                <div className={styles.headerRight}>
                  <div className={styles.price}>612.45</div>
                  <div className={styles.meta}>
                    +2.41% | FUNDING: 0.0100%
                    <br />
                    24H VOL: 1.2M BNB
                  </div>
                </div>
              </div>

              <div className={styles.crtBody}>
                <div className={styles.chartArea}>
                  <div className={styles.chartGridBg} />
                  {CANDLES.map(([isBull, bodyHeight, wickHeight, bottom], index) => (
                    <div key={`${index}-${bodyHeight}`} className={styles.candleWrapper}>
                      <div
                        className={`${styles.candle} ${isBull ? styles.bull : styles.bear}`}
                        style={{ height: `${bodyHeight}px`, bottom: `${bottom}px` }}
                      >
                        <span
                          className={styles.wick}
                          style={{ height: `${wickHeight}px`, bottom: `${-((wickHeight - bodyHeight) / 2)}px` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.orderbook}>
                  {SELL_ROWS.map((row) => (
                    <div key={`sell-${row.price}`} className={`${styles.obRow} ${styles.obSell}`}>
                      <span>{row.price}</span>
                      <span>{row.size}</span>
                    </div>
                  ))}
                  <div className={styles.obDivider} />
                  {BUY_ROWS.map((row) => (
                    <div key={`buy-${row.price}`} className={`${styles.obRow} ${styles.obBuy}`}>
                      <span>{row.price}</span>
                      <span>{row.size}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <canvas ref={noiseCanvasRef} id="crt-noise" className={styles.crtNoise} aria-hidden="true" />
            <div className={styles.crtGlare} aria-hidden="true" />
          </div>
        </section>

        <aside className={styles.controlsModule}>
          <div className={`${styles.hwWell} ${styles.topSection}`}>
            <div className={styles.toggles}>
              <Toggle label="MODE" active={modeActive} onToggle={() => setModeActive((value) => !value)} />
              <Toggle label="DATA" active={dataActive} onToggle={() => setDataActive((value) => !value)} />
            </div>

            <div className={styles.lcdPanel}>
              <div className={styles.lcdRow}>
                <span>BAL</span>
                <span>$142,500.00</span>
              </div>
              <div className={styles.lcdRow}>
                <span>EQT</span>
                <span>$142,500.00</span>
              </div>
              <div className={styles.lcdDivider} />
              <div className={styles.lcdRow}>
                <span>POS</span>
                <span>NONE</span>
              </div>
            </div>
          </div>

          <div className={`${styles.hwWell} ${styles.pulseGrid}`}>
            <div className={`${styles.engravedLabel} ${styles.noMargin}`}>PULSE ANALYSIS</div>

            <div className={styles.ledRow}>
              <div className={styles.ledLabel}>WIN RATE</div>
              <div className={styles.ledBar}>
                {Array.from({ length: 10 }, (_, index) => (
                  <div
                    key={`win-${index}`}
                    className={`${styles.led} ${index < 7 ? styles.ledOnGreen : index === 7 ? styles.ledOnYellow : ""}`}
                  />
                ))}
              </div>
              <span className={styles.rowMetric}>80%</span>
            </div>

            <div className={styles.ledRow}>
              <div className={styles.ledLabel}>RISK LVL</div>
              <div className={styles.ledBar}>
                {Array.from({ length: 10 }, (_, index) => (
                  <div key={`risk-${index}`} className={`${styles.led} ${index < 2 ? styles.ledOnGreen : index === 2 ? styles.ledOnYellow : ""}`} />
                ))}
              </div>
              <span className={styles.rowMetric}>LOW</span>
            </div>
          </div>

          <div className={styles.inputSection}>
            <div className={`${styles.hwWell} ${styles.numpadWrapper}`}>
              <div className={styles.engravedLabel}>AMOUNT (BNB)</div>
              <div className={styles.lcdMini}>{amount || "0.00"}</div>
              <div className={styles.numpadGrid}>
                {NUMPAD_VALUES.map((value) => (
                  <button key={value} type="button" className={styles.gridButton} onClick={() => handleNumpadPress(value)}>
                    <span>{value}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={`${styles.hwWell} ${styles.leverageWrapper}`}>
              <div className={styles.engravedLabel}>
                LEVERAGE: <span className={styles.leverageValue}>{leverage}x</span>
              </div>
              <div className={styles.knobContainer}>
                <div className={styles.knobBase} />
                <button
                  ref={knobRef}
                  type="button"
                  className={styles.knobIndicator}
                  style={{ transform: `rotate(${currentAngle}deg)` }}
                  aria-label="Adjust leverage"
                >
                  <span className={styles.indicatorMark} />
                </button>
              </div>
              <div className={styles.leverageRange}>
                <span>1x</span>
                <span>100x</span>
              </div>
            </div>
          </div>

          <div className={styles.grill} />

          <div className={styles.actionSection}>
            <button type="button" className={`${styles.actionButton} ${styles.buyButton}`}>
              <div className={styles.buttonLed} />
              BUY
            </button>
            <button type="button" className={`${styles.actionButton} ${styles.sellButton}`}>
              <div className={styles.buttonLed} />
              SELL
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}
