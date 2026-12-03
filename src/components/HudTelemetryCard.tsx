"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Lock, X } from "lucide-react";

export type HudSide = "left" | "right";

export interface HudCardData {
  id: string;
  eyebrow: string;
  badge: string;
  title: string;
  subtitle?: string;
  summary: string;
  bullets: string[];
  tags: string[];
  link?: string | null;
}

interface HudTelemetryCardProps {
  data: HudCardData;
  pinned: boolean;
  side: HudSide;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function HudTelemetryCard({
  data,
  pinned,
  side,
  onClose,
  onPrev,
  onNext,
}: HudTelemetryCardProps) {
  // Flatten all text segments so a single clock types everything sequentially
  const segments = useMemo(() => {
    const list: string[] = [
      data.eyebrow,
      data.badge,
      data.title,
      data.subtitle ?? "",
      data.summary,
      ...data.bullets,
      ...data.tags,
    ];
    return list;
  }, [data]);

  const totalChars = useMemo(
    () => segments.reduce((sum, seg) => sum + seg.length, 0),
    [segments]
  );

  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    if (totalChars === 0) return;

    // Fast terminal typewriter (~240 chars/sec) so full card completes in ~0.8-1.4s
    const charsPerTick = Math.max(2, Math.ceil(totalChars / 48));
    const interval = setInterval(() => {
      setTypedCount((prev) => {
        if (prev + charsPerTick >= totalChars) {
          clearInterval(interval);
          return totalChars;
        }
        return prev + charsPerTick;
      });
    }, 18);

    return () => clearInterval(interval);
  }, [totalChars]);

  // Slice each segment cleanly from the cumulative character budget
  const sliced = useMemo(() => {
    let remaining = typedCount;
    let activeIdx = -1;
    const out = segments.map((seg, idx) => {
      if (remaining <= 0) return "";
      if (remaining < seg.length) {
        if (activeIdx === -1) activeIdx = idx;
        const part = seg.slice(0, remaining);
        remaining = 0;
        return part;
      }
      remaining -= seg.length;
      return seg;
    });
    return { out, activeIdx };
  }, [segments, typedCount]);

  const isTyping = typedCount < totalChars;
  const { out, activeIdx } = sliced;

  const eyebrowText = out[0];
  const badgeText = out[1];
  const titleText = out[2];
  const subtitleText = out[3];
  const summaryText = out[4];
  const bulletStart = 5;
  const tagStart = bulletStart + data.bullets.length;

  const cursor = (idx: number) =>
    isTyping && activeIdx === idx ? (
      <span className="inline-block w-1.5 h-3 bg-white ml-0.5 align-middle animate-pulse" />
    ) : null;

  const sidePositionClass =
    side === "left"
      ? "sm:left-0 sm:right-auto"
      : "sm:right-12 sm:left-auto";

  return (
    <motion.div
      key={data.id}
      initial={{ opacity: 0, x: side === "left" ? -14 : 14, scaleY: 0.96 }}
      animate={{
        opacity: [0, 0.92, 0.22, 1, 0.58, 1],
        x: [side === "left" ? -10 : 10, 2, -2, 0],
        scaleY: [0.94, 1.01, 0.99, 1],
      }}
      exit={{
        opacity: [1, 0.3, 0.75, 0],
        transition: { duration: 0.16 },
      }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onClick={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      className={`fixed bottom-16 left-3 right-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:absolute sm:w-[310px] md:w-[340px] z-[65] ${sidePositionClass} ${
        pinned ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <div className="relative border border-white/30 bg-black/88 backdrop-blur-md p-4 font-mono shadow-[0_0_30px_rgba(255,255,255,0.08)]">
        {/* Corner HUD brackets */}
        <span className="pointer-events-none absolute -top-px -left-px w-2.5 h-2.5 border-t-2 border-l-2 border-white" />
        <span className="pointer-events-none absolute -top-px -right-px w-2.5 h-2.5 border-t-2 border-r-2 border-white" />
        <span className="pointer-events-none absolute -bottom-px -left-px w-2.5 h-2.5 border-b-2 border-l-2 border-white" />
        <span className="pointer-events-none absolute -bottom-px -right-px w-2.5 h-2.5 border-b-2 border-r-2 border-white" />

        {/* Subtle CRT scanline overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 3px)",
          }}
        />

        <div className="relative z-10">
          {/* Header Meta + Close */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex flex-wrap items-center gap-1.5 min-h-[20px]">
              {eyebrowText && (
                <span className="text-[9px] font-bold uppercase tracking-widest text-white/65 border border-white/20 px-1.5 py-0.5">
                  {eyebrowText}
                  {cursor(0)}
                </span>
              )}
              {badgeText && (
                <span className="text-[9px] font-bold uppercase tracking-widest text-black bg-white px-1.5 py-0.5">
                  {badgeText}
                  {cursor(1)}
                </span>
              )}
            </div>

            {pinned && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="border border-white/25 p-1 text-white/75 hover:bg-white hover:text-black transition-colors shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Title & Subtitle */}
          <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-white min-h-[24px]">
            {titleText}
            {cursor(2)}
          </h3>
          {data.subtitle && (
            <p className="text-[11px] text-white/55 font-medium mb-2 min-h-[16px]">
              {subtitleText}
              {cursor(3)}
            </p>
          )}

          {/* Summary */}
          <p className="text-[11px] sm:text-xs text-white/80 leading-relaxed mb-3 min-h-[36px]">
            {summaryText}
            {cursor(4)}
          </p>

          {/* Bullets */}
          {data.bullets.length > 0 && (
            <ul className="space-y-1 mb-3">
              {data.bullets.map((b, idx) => {
                const segIdx = bulletStart + idx;
                const text = out[segIdx];
                if (!text && activeIdx !== segIdx) return null;
                return (
                  <li
                    key={b}
                    className="flex items-start gap-1.5 text-[10px] sm:text-[11px] text-white/75 leading-snug"
                  >
                    <span className="mt-1 w-1 h-1 bg-white shrink-0" />
                    <span>
                      {text}
                      {cursor(segIdx)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-3 min-h-[20px]">
            {data.tags.map((tag, idx) => {
              const segIdx = tagStart + idx;
              const text = out[segIdx];
              if (!text) return null;
              return (
                <span
                  key={tag}
                  className="text-[9px] font-bold uppercase tracking-wider border border-white/25 bg-white/5 px-1.5 py-0.5 text-white/90"
                >
                  {text}
                  {cursor(segIdx)}
                </span>
              );
            })}
          </div>

          {/* Footer */}
          <div className="pt-2.5 border-t border-white/15 flex items-center justify-between gap-2">
            {pinned ? (
              <>
                {data.link ? (
                  <a
                    href={data.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-white text-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest hover:bg-white/85 transition-colors"
                  >
                    <span>Visit</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-white/45">
                    <Lock className="w-3 h-3" />
                    <span>Private Build</span>
                  </span>
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous item"
                    className="border border-white/20 p-1 text-white/75 hover:bg-white hover:text-black transition-colors"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next item"
                    className="border border-white/20 p-1 text-white/75 hover:bg-white hover:text-black transition-colors"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </>
            ) : (
              <span className="text-[9px] font-bold uppercase tracking-widest text-white/45 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-white animate-pulse" />
                <span>Signal locked · Click to pin</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
