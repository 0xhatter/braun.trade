"use client";

import { useState } from "react";
import { PulseTraderTerminalLayout } from "./PulseTraderTerminalShared";
import styles from "./PulseTraderTerminalV2.module.css";

const matrixTokens = [
  { symbol: "BTC", color: "#F7931A" },
  { symbol: "ETH", color: "#627EEA" },
  { symbol: "SOL", color: "#14F195" },
  { symbol: "AVAX", color: "#E84142" },
  { symbol: "ARB", color: "#28A0F0" },
  { symbol: "OP", color: "#FF0420" },
  { symbol: "LINK", color: "#2A5ADA" },
  { symbol: "UNI", color: "#FF007A" },
  { symbol: "AAVE", color: "#B6509E" },
  { symbol: "MKR", color: "#1AAB9B" },
  { symbol: "SNX", color: "#00D1FF" },
  { symbol: "CRV", color: "#FFFF00" },
  { symbol: "SUSHI", color: "#FA52A0" },
  { symbol: "COMP", color: "#00D395" },
  { symbol: "YFI", color: "#006BE6" },
  { symbol: "1INCH", color: "#111111" },
  { symbol: "DYDX", color: "#6966FF" },
  { symbol: "PERP", color: "#31C8D4" },
  { symbol: "GMX", color: "#005BCA" },
  { symbol: "GNS", color: "#42F090" },
  { symbol: "VELA", color: "#00AEE9" },
  { symbol: "APEX", color: "#000000" },
  { symbol: "MNT", color: "#111111" },
  { symbol: "APT", color: "#F2A133" },
];

export default function PulseTraderTokenMatrixPage() {
  const [activeToken, setActiveToken] = useState("BTC");

  return (
    <PulseTraderTerminalLayout activeTab="matrix">
      <div className={styles.tokenMatrixGrid}>
        {matrixTokens.map((token) => {
          const isActive = token.symbol === activeToken;

          return (
            <button
              key={token.symbol}
              type="button"
              className={`${styles.hwButton} ${styles.tokenMatrixButton} ${
                isActive ? styles.tokenMatrixButtonActive : ""
              }`}
              onClick={() => setActiveToken(token.symbol)}
            >
              <div className={styles.tokenDot} style={{ background: token.color }} />
              {token.symbol}
            </button>
          );
        })}
      </div>
    </PulseTraderTerminalLayout>
  );
}
