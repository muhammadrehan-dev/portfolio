"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { Panel } from "../Panel";
import { SecurityGyroscope } from "../SecurityGyroscope";
import { HudCardData, HudSide, HudTelemetryCard } from "../HudTelemetryCard";
import { SecurityMilestone, securityMilestones } from "@/data/security";

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 1.35;
const ZOOM_STEP = 0.15;

function toHudData(m: SecurityMilestone): HudCardData {
  return {
    id: m.id,
    eyebrow: "Security Telemetry",
    badge: m.badge,
    title: m.title,
    summary: m.summary,
    bullets: m.details,
    tags: m.tools,
  };
}

export function SecurityPanel() {
  const [zoom, setZoom] = useState<number>(1);
  const [selected, setSelected] = useState<SecurityMilestone | null>(null);
  const [hovered, setHovered] = useState<SecurityMilestone | null>(null);
  const [hudSide, setHudSide] = useState<HudSide>("right");

  useEffect(() => {
    if (!selected) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setSelected(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [selected]);

  const activeMilestone = selected ?? hovered;
  const isPinned = Boolean(selected);

  const handleSelectMilestone = useCallback(
    (milestone: SecurityMilestone | null, side?: HudSide) => {
      setSelected(milestone);
      if (side) setHudSide(side);
    },
    []
  );

  const handleHoverMilestone = useCallback(
    (milestone: SecurityMilestone | null, side?: HudSide) => {
      setHovered(milestone);
      if (milestone && side && !selected) {
        setHudSide(side);
      }
    },
    [selected]
  );

  const stepMilestone = (delta: number) => {
    if (!selected) return;
    const idx = securityMilestones.findIndex((m) => m.id === selected.id);
    if (idx === -1) return;
    const nextIndex =
      (idx + delta + securityMilestones.length) % securityMilestones.length;
    setSelected(securityMilestones[nextIndex]);
  };

  return (
    <Panel id="security" index={5} bgImage="/media/security-bg.jpg">
      <div
        className="w-full max-w-6xl mx-auto"
        onClick={() => {
          if (selected) setSelected(null);
        }}
      >
        {/* Header */}
        <div className="mb-2">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-5xl md:text-6xl font-black leading-none"
          >
            HUNTING BUGS.{" "}
            <span className="text-white/50">SECURING SYSTEMS.</span>
          </motion.h2>
          <p className="text-white/50 text-[11px] sm:text-xs tracking-wider uppercase mt-1.5">
            Drag cipher rings to rotate · Hover or click any milestone node
          </p>
        </div>

        {/* Open 3D Cryptographic Gyroscope + Side Flickering HUD Card + Vertical Zoom Rail */}
        <div className="relative">
          <SecurityGyroscope
            milestones={securityMilestones}
            zoom={zoom}
            selectedMilestone={selected}
            onSelectMilestone={handleSelectMilestone}
            onHoverMilestone={handleHoverMilestone}
          />

          <AnimatePresence mode="wait">
            {activeMilestone && (
              <HudTelemetryCard
                key={activeMilestone.id}
                data={toHudData(activeMilestone)}
                pinned={isPinned}
                side={hudSide}
                onClose={() => setSelected(null)}
                onPrev={() => stepMilestone(-1)}
                onNext={() => stepMilestone(1)}
              />
            )}
          </AnimatePresence>

          {/* Vertical Icon-Only Zoom Controls */}
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col border border-white/25 bg-black/55 backdrop-blur-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))))
              }
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              title="Zoom in"
              className="w-9 h-9 flex items-center justify-center text-white/80 hover:bg-white hover:text-black disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white/80 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))))
              }
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              title="Zoom out"
              className="w-9 h-9 flex items-center justify-center border-t border-white/25 text-white/80 hover:bg-white hover:text-black disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white/80 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
