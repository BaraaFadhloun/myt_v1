"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { HighlightText } from "./tools/HighlightText";

type InfoPanelProps = {
  title: string;
  subtitle?: string | ReactNode;
  tag?: string;
  align?: "left" | "center" | "right";
  highlightPhrases?: string[];
  theme?: "dark" | "light";
};

const alignmentMap: Record<NonNullable<InfoPanelProps["align"]>, string> = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

export default function InfoPanel({
  title,
  subtitle,
  tag,
  align = "center",
  highlightPhrases = [],
  theme = "dark",
}: InfoPanelProps) {
  const isDark = theme !== "light";
  const shouldHighlight = typeof subtitle === "string" && highlightPhrases.length > 0;
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center px-4 py-6">
      <div
        className={cn(
          "w-full max-w-6xl flex flex-col gap-3 sm:gap-4",
          alignmentMap[align],
        )}
      >
        {tag && (
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] backdrop-blur-sm",
              isDark
                ? "border border-white/25 bg-white/10 text-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
                : "border border-slate-200/90 bg-white text-slate-700 shadow-[0_12px_30px_rgba(0,0,0,0.12)]",
            )}
          >
            {tag}
          </span>
        )}
        <h1
          className={cn(
            "text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight",
            isDark
              ? "text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
              : "text-slate-900 drop-shadow-[0_10px_28px_rgba(0,0,0,0.15)]",
          )}
        >
          {title}
        </h1>
        {subtitle ? (
          shouldHighlight ? (
            <HighlightText
              text={subtitle}
              highlights={highlightPhrases}
              className={cn(
                "max-w-4xl text-base sm:text-lg",
                isDark
                  ? "text-white/80 drop-shadow-[0_12px_30px_rgba(0,0,0,0.55)]"
                  : "text-slate-700 drop-shadow-[0_12px_22px_rgba(0,0,0,0.12)]",
              )}
            />
          ) : (
            <p
              className={cn(
                "max-w-4xl text-base sm:text-lg",
                isDark
                  ? "text-white/80 drop-shadow-[0_12px_30px_rgba(0,0,0,0.55)]"
                  : "text-slate-700 drop-shadow-[0_12px_22px_rgba(0,0,0,0.12)]",
              )}
            >
              {subtitle}
            </p>
          )
        ) : null}
      </div>
    </div>
  );
}
