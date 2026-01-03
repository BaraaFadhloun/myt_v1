"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type HoverBubbleProps = {
  label: ReactNode;
  children: ReactNode;
  className?: string;
  panelClassName?: string;
};

export default function HoverBubble({
  label,
  children,
  className,
  panelClassName,
}: HoverBubbleProps) {
  return (
    <div className={cn("group relative inline-flex", className)}>
      <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/70 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
        {label}
      </div>
      <div
        className={cn(
          "pointer-events-none absolute bottom-full right-0 mb-2 w-[min(22rem,calc(100vw-2rem))]",
          "translate-y-1 opacity-0 transition duration-150 ease-out",
          "group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100",
          panelClassName,
        )}
      >
        <div className="rounded-2xl border border-white/10 bg-slate-950/90 p-3 text-sm text-white shadow-[0_18px_70px_rgba(0,0,0,0.6)] backdrop-blur-md">
          {children}
        </div>
      </div>
    </div>
  );
}

