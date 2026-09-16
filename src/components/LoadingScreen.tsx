"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          setTimeout(() => setShow(false), 400);
          return 100;
        }
        return p + Math.random() * 15 + 5;
      });
    }, 120);

    return () => clearInterval(timer);
  }, []);

  if (!show) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-400 ${
        progress >= 100 ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-2xl bg-burgundy/10 blur-2xl" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-burgundy/20 bg-surface">
          <Sparkles className="h-8 w-8 text-burgundy" />
        </div>
      </div>

      <h1 className="font-display mb-2 text-xl font-semibold text-text-primary">
        Creator Studio
      </h1>
      <p className="mb-8 text-sm text-text-secondary">
        Preparing your workspace...
      </p>

      <div className="w-64">
        <div className="h-[3px] overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-burgundy transition-all duration-300 ease-out"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
