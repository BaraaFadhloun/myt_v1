"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

type MathVisualizerProps = {
  theme?: "dark" | "light";
  focusX?: number;
  className?: string;
};

function evaluateFunction(x: number) {
  return (3 * x * x - 4 * x) * Math.log(x * x + 1);
}

function evaluateDerivative(x: number) {
  return (6 * x - 4) * Math.log(x * x + 1) + (3 * x * x - 4 * x) * ((2 * x) / (x * x + 1));
}

export default function MathVisualizer({ theme = "dark", focusX = 2, className }: MathVisualizerProps) {
  const isDark = theme !== "light";
  const muted = isDark ? "text-slate-400" : "text-slate-600";
  const panelTone = isDark
    ? "border-slate-800 bg-slate-900/60 text-slate-100"
    : "border-slate-200 bg-slate-50 text-slate-900";
  const { fx, dx, path, tangent, point } = useMemo(() => {
    const clampedX = Math.min(3, Math.max(-2, focusX));
    const fxValue = evaluateFunction(clampedX);
    const dxValue = evaluateDerivative(clampedX);

    const minX = -2;
    const maxX = 3;
    const steps = 40;
    const width = 280;
    const height = 160;
    const pad = 14;

    const samples = Array.from({ length: steps }, (_, index) => {
      const x = minX + (index / (steps - 1)) * (maxX - minX);
      return { x, y: evaluateFunction(x) };
    });

    const yMin = samples.reduce((min, item) => Math.min(min, item.y), samples[0]?.y ?? 0);
    const yMax = samples.reduce((max, item) => Math.max(max, item.y), samples[0]?.y ?? 1);
    const yRange = yMax - yMin || 1;

    const toSvgPoint = (x: number, y: number) => {
      const px = pad + ((x - minX) / (maxX - minX)) * (width - pad * 2);
      const py = height - pad - ((y - yMin) / yRange) * (height - pad * 2);
      return { px, py };
    };

    const pathString = samples
      .map((item, index) => {
        const { px, py } = toSvgPoint(item.x, item.y);
        return `${index === 0 ? "M" : "L"}${px.toFixed(2)},${py.toFixed(2)}`;
      })
      .join(" ");

    const tangentRadius = 0.6;
    const tangentStartX = clampedX - tangentRadius;
    const tangentEndX = clampedX + tangentRadius;
    const tangentStartY = fxValue + dxValue * (tangentStartX - clampedX);
    const tangentEndY = fxValue + dxValue * (tangentEndX - clampedX);

    const tangentStart = toSvgPoint(tangentStartX, tangentStartY);
    const tangentEnd = toSvgPoint(tangentEndX, tangentEndY);
    const focusPoint = toSvgPoint(clampedX, fxValue);

    return {
      fx: fxValue,
      dx: dxValue,
      path: pathString,
      tangent: { start: tangentStart, end: tangentEnd },
      point: focusPoint,
    };
  }, [focusX]);

  return (
    <div
      className={cn(
        "w-full rounded-2xl border px-5 py-4 sm:px-6 sm:py-5",
        isDark
          ? "border-slate-800 bg-slate-950/80 text-slate-50"
          : "border-slate-200 bg-white text-slate-900 shadow-sm",
        className,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1 space-y-3">
          <p
            className={cn(
              "text-xs font-semibold uppercase tracking-[0.18em]",
              isDark ? "text-slate-500" : "text-slate-600",
            )}
          >
            Math visualizer
          </p>
          <div className="space-y-2 text-sm sm:text-base leading-relaxed">
            <p>
              Function:{" "}
              <code className="rounded bg-black/10 px-1.5 py-0.5">f(x) = (3x^2 - 4x) * ln(x^2 + 1)</code>
            </p>
            <p className={cn("text-sm", muted)}>
              Product rule: f'(x) = (6x - 4) ln(x^2 + 1) + (3x^2 - 4x) * (2x / (x^2 + 1))
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className={cn("rounded-lg border px-3 py-2 text-sm sm:text-base", panelTone)}>
                <div className={cn("text-xs uppercase tracking-[0.12em]", muted)}>Point</div>
                <div className="font-semibold">x = {focusX}</div>
                <div className={cn("text-xs mt-1", muted)}>f(x) ≈ {fx.toFixed(3)}</div>
              </div>
              <div className={cn("rounded-lg border px-3 py-2 text-sm sm:text-base", panelTone)}>
                <div className={cn("text-xs uppercase tracking-[0.12em]", muted)}>Slope</div>
                <div className="font-semibold">f'(x) ≈ {dx.toFixed(3)}</div>
                <div className={cn("text-xs mt-1", muted)}>8 ln 5 + 16/5 ≈ 16.076</div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-2 flex w-full items-center justify-center sm:mt-0 sm:w-[320px]">
          <svg viewBox="0 0 280 160" role="img" aria-label="Graph of the function with tangent line">
            <defs>
              <linearGradient id="curveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={isDark ? "#60a5fa" : "#2563eb"} />
                <stop offset="100%" stopColor={isDark ? "#a78bfa" : "#7c3aed"} />
              </linearGradient>
            </defs>
            <rect
              x="0"
              y="0"
              width="280"
              height="160"
              rx="12"
              className={cn(isDark ? "fill-slate-900/60" : "fill-slate-100")}
            />
            <line
              x1="14"
              y1="146"
              x2="266"
              y2="146"
              className={cn(isDark ? "stroke-slate-700" : "stroke-slate-300")}
              strokeWidth="1"
            />
            <line
              x1="20"
              y1="14"
              x2="20"
              y2="146"
              className={cn(isDark ? "stroke-slate-700" : "stroke-slate-300")}
              strokeWidth="1"
            />
            <path d={path} stroke="url(#curveStroke)" strokeWidth="2.5" fill="none" />
            <line
              x1={tangent.start.px}
              y1={tangent.start.py}
              x2={tangent.end.px}
              y2={tangent.end.py}
              stroke={isDark ? "#fbbf24" : "#d97706"}
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <circle cx={point.px} cy={point.py} r="4" fill={isDark ? "#fbbf24" : "#d97706"} />
            <text
              x={point.px + 8}
              y={point.py - 8}
              className={cn("text-[10px] font-semibold", isDark ? "fill-slate-200" : "fill-slate-700")}
            >
              x = {focusX}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
