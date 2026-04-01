"use client";

import { forwardRef } from "react";
import hardwareStyles from "./BraunHardware.module.css";

function joinClasses(...values) {
  return values.filter(Boolean).join(" ");
}

export function BraunScrew({ positionClassName }) {
  return <div className={joinClasses(hardwareStyles.screw, positionClassName)} />;
}

export function BraunHardwareButton({
  className,
  active = false,
  accent,
  fillOnly = false,
  label,
  children,
  ...props
}) {
  return (
    <button
      {...props}
      className={joinClasses(
        hardwareStyles.button,
        active ? hardwareStyles.activeState : "",
        accent === "redDot" ? hardwareStyles.redDot : "",
        fillOnly ? hardwareStyles.fillOnly : "",
        className
      )}
    >
      <svg viewBox="0 0 24 24">{children}</svg>
      {label ? <span className={hardwareStyles.assetLabel}>{label}</span> : null}
    </button>
  );
}

export const BraunRotaryKnob = forwardRef(function BraunRotaryKnob(
  { angle, assemblyClassName, moatClassName, knobClassName, indicatorClassName, size = "default", style, ...props },
  ref
) {
  const sizeClassName = size === "compact" ? hardwareStyles.compact : hardwareStyles.defaultSize;

  return (
    <div className={joinClasses(hardwareStyles.knobAssembly, sizeClassName, assemblyClassName)} style={style}>
      <div className={joinClasses(hardwareStyles.knobMoat, moatClassName)}>
        <button
          {...props}
          ref={ref}
          type="button"
          className={joinClasses(hardwareStyles.knob, knobClassName)}
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <span className={joinClasses(hardwareStyles.knobIndicator, indicatorClassName)} />
        </button>
      </div>
    </div>
  );
});
