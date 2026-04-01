"use client";

import { useEffect, useRef, useState } from "react";
import { PulseTraderTerminalLayout } from "./PulseTraderTerminalShared";
import styles from "./PulseTraderTerminalV2.module.css";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function DialControl({ label, value, setValue, min, max, suffix, sublabel }) {
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef(0);
  const startValueRef = useRef(value);

  useEffect(() => {
    if (!dragging) return undefined;

    const handlePointerMove = (event) => {
      const delta = (event.clientX - startXRef.current) * 0.18;
      const nextValue = clamp(Math.round(startValueRef.current + delta), min, max);
      setValue(nextValue);
    };

    const handlePointerUp = () => {
      setDragging(false);
      document.body.style.userSelect = "";
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [dragging, max, min, setValue]);

  const angle = ((value - min) / (max - min)) * 300 - 150;

  return (
    <div className={styles.dialSection}>
      <span className={styles.dialLabel}>{label}</span>
      <div className={styles.dialHousing}>
        <div className={styles.dialBezel}>
          <button
            type="button"
            className={`${styles.dial} ${dragging ? styles.dialDragging : ""}`}
            style={{ transform: `rotate(${angle}deg)` }}
            onPointerDown={(event) => {
              startXRef.current = event.clientX;
              startValueRef.current = value;
              setDragging(true);
              document.body.style.userSelect = "none";
            }}
            aria-label={label}
          >
            <div className={styles.dialIndicator} />
          </button>
        </div>
      </div>
      <div className={styles.dialValueBlock}>
        <div className={styles.engravedNum}>
          {value}
          {suffix}
        </div>
        <div className={styles.tMonoSmall}>{sublabel}</div>
      </div>
    </div>
  );
}

export default function PulseTraderTerminalV2() {
  const [allocation, setAllocation] = useState(25);
  const [leverage, setLeverage] = useState(10);
  const [drawdown, setDrawdown] = useState(15);

  return (
    <PulseTraderTerminalLayout activeTab="size">
      <div className={styles.sizePanel}>
        <div className={styles.dialGrid}>
          <DialControl
            label="ALLOCATION"
            value={allocation}
            setValue={setAllocation}
            min={0}
            max={100}
            suffix="%"
            sublabel="PORTFOLIO WEIGHT"
          />
          <DialControl
            label="LEVERAGE"
            value={leverage}
            setValue={setLeverage}
            min={1}
            max={50}
            suffix="x"
            sublabel="NOTIONAL MULTIPLIER"
          />
          <DialControl
            label="DRAWDOWN"
            value={drawdown}
            setValue={setDrawdown}
            min={1}
            max={30}
            suffix="%"
            sublabel="MAX LOSS LIMIT"
          />
        </div>

        <div className={`${styles.panelInset} ${styles.resultPanel}`}>
          <div>
            <div className={styles.tLabelMuted}>Resulting Position</div>
            <div className={styles.resultValue}>
              1.24 BTC <span className={styles.resultSub}>($86,896.72)</span>
            </div>
          </div>
          <div className={styles.resultDivider} />
          <div className={styles.resultRight}>
            <div className={styles.tLabelMuted}>Liq. Price (Est)</div>
            <div className={styles.resultDanger}>63,412.50</div>
          </div>
        </div>
      </div>
    </PulseTraderTerminalLayout>
  );
}
