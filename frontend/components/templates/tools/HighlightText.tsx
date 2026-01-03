import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export type HighlightTextProps = {
  text: string;
  highlights?: string[];
  className?: string;
  markClassName?: string;
  as?: keyof JSX.IntrinsicElements;
};

function escapeRegExp(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function highlightSegments(
  text: string,
  highlights: string[] = [],
  markClassName?: string,
): ReactNode[] {
  if (!highlights.length) return [text];

  return highlights.reduce<ReactNode[]>((segments, phrase, highlightIndex) => {
    const safePhrase = escapeRegExp(phrase);
    if (!safePhrase) return segments;

    return segments.flatMap((segment, segmentIndex) => {
      if (typeof segment !== "string") return [segment];

      const parts = segment.split(new RegExp(`(${safePhrase})`, "g"));
      return parts.map((part, partIndex) =>
        part === phrase ? (
          <mark
            key={`h-${highlightIndex}-${segmentIndex}-${partIndex}`}
            className={cn(
              "bg-amber-400/80 text-slate-900 px-1 rounded",
              markClassName,
            )}
          >
            {part}
          </mark>
        ) : (
          part
        ),
      );
    });
  }, [text]);
}

export function HighlightText({
  text,
  highlights = [],
  className,
  markClassName,
  as: Component = "span",
}: HighlightTextProps) {
  const nodes = highlightSegments(text, highlights, markClassName);

  return <Component className={className}>{nodes}</Component>;
}
