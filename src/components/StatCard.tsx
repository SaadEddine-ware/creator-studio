"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  className?: string;
}

function AnimatedNumber({ value }: { value: string | number }) {
  const [display, setDisplay] = useState("0");
  const target = typeof value === "string" ? value : String(value);

  useEffect(() => {
    const num = parseInt(target.replace(/[^0-9]/g, ""), 10);
    if (isNaN(num)) {
      setDisplay(target);
      return;
    }

    const suffix = target.replace(/[0-9,]/g, "");
    const duration = 1200;
    const steps = 40;
    const increment = num / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), num);
      setDisplay(current.toLocaleString() + suffix);
      if (step >= steps) clearInterval(timer);
    }, duration / steps);

    return () => clearInterval(timer);
  }, [target]);

  return <span>{display}</span>;
}

export default function StatCard({ label, value, icon, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface p-5 transition-all duration-300 hover:border-burgundy/20",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <p className="text-[10px] font-medium uppercase tracking-widest text-text-secondary">
          {label}
        </p>
        {icon && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-burgundy/10 text-burgundy">
            {icon}
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-text-primary">
          <AnimatedNumber value={value} />
        </p>
      </div>
    </div>
  );
}
