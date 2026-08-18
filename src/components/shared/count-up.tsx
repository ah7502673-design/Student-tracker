"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { formatCurrency } from "@/lib/utils";

export function CountUp({
  value,
  currency,
  className,
  signed = false,
}: {
  value: number;
  currency: string;
  className?: string;
  signed?: boolean;
}) {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { stiffness: 120, damping: 20, mass: 0.6 });
  const [display, setDisplay] = React.useState("0");

  React.useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  React.useEffect(() => {
    const unsub = spring.on("change", (latest) => {
      const formatted = formatCurrency(Math.abs(latest), currency);
      setDisplay(signed && value < 0 ? `-${formatted}` : signed && value > 0 ? `+${formatted}` : formatted);
    });
    return unsub;
  }, [spring, currency, signed, value]);

  return (
    <motion.span className={className} aria-label={formatCurrency(value, currency)}>
      {display}
    </motion.span>
  );
}

/** Simpler plain-number count-up (no currency formatting) for counts/percentages. */
export function CountUpNumber({
  value,
  className,
  decimals = 0,
  suffix = "",
}: {
  value: number;
  className?: string;
  decimals?: number;
  suffix?: string;
}) {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { stiffness: 120, damping: 20, mass: 0.6 });
  const rounded = useTransform(spring, (latest) => `${latest.toFixed(decimals)}${suffix}`);
  const [display, setDisplay] = React.useState(`0${suffix}`);

  React.useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  React.useEffect(() => {
    const unsub = rounded.on("change", setDisplay);
    return unsub;
  }, [rounded]);

  return <motion.span className={className}>{display}</motion.span>;
}
