"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Minus, Plus, Radar } from "lucide-react";
import { Panel } from "../Panel";
import { ProjectsGlobeRadar, ViewMode } from "../ProjectsGlobeRadar";
import { HudCardData, HudSide, HudTelemetryCard } from "../HudTelemetryCard";
import { ProjectItem, projects } from "@/data/projects";

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 1.35;
const ZOOM_STEP = 0.15;

function toHudData(p: ProjectItem): HudCardData {
  return {
    id: p.id,
    eyebrow: p.category,
    badge: p.status,
    title: p.name,
    subtitle: p.tagline,
    summary: p.desc,
    bullets: p.highlights,
    tags: p.tags,
    link: p.link,
  };
}

export function ProjectsPanel() {
  const [mode, setMode] = useState<ViewMode>("globe");
  const [zoom, setZoom] = useState<number>(1);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [hudSide, setHudSide] = useState<HudSide>("right");

  useEffect(() => {
    if (!selectedProject) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setSelectedProject(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [selectedProject]);

  const activeProject = selectedProject ?? hoveredProject;
  const isPinned = Boolean(selectedProject);

  const handleSelectProject = useCallback(
    (project: ProjectItem | null, side?: HudSide) => {
      setSelectedProject(project);
      if (side) setHudSide(side);
    },
    []
  );

  const handleHoverProject = useCallback(
    (project: ProjectItem | null, side?: HudSide) => {
      setHoveredProject(project);
      if (project && side && !selectedProject) {
        setHudSide(side);
      }
    },
    [selectedProject]
  );

  const stepProject = (delta: number) => {
    if (!selectedProject) return;
    const idx = projects.findIndex((p) => p.id === selectedProject.id);
    if (idx === -1) return;
    const nextIndex = (idx + delta + projects.length) % projects.length;
    setSelectedProject(projects[nextIndex]);
  };

  return (
    <Panel id="projects" index={4} bgImage="/media/projects-bg.jpg">
      <div
        className="w-full max-w-6xl mx-auto"
        onClick={() => {
          if (selectedProject) setSelectedProject(null);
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
            SELECTED WORK
          </motion.h2>
          <p className="text-white/50 text-[11px] sm:text-xs tracking-wider uppercase mt-1.5">
            Drag to rotate · Hover or click any project node
          </p>
        </div>

        {/* Open 3D Globe / Radar + Side Flickering HUD Card + Vertical Icon Rail */}
        <div className="relative">
          <ProjectsGlobeRadar
            projects={projects}
            mode={mode}
            zoom={zoom}
            selectedProject={selectedProject}
            onSelectProject={handleSelectProject}
            onHoverProject={handleHoverProject}
          />

          <AnimatePresence mode="wait">
            {activeProject && (
              <HudTelemetryCard
                key={activeProject.id}
                data={toHudData(activeProject)}
                pinned={isPinned}
                side={hudSide}
                onClose={() => setSelectedProject(null)}
                onPrev={() => stepProject(-1)}
                onNext={() => stepProject(1)}
              />
            )}
          </AnimatePresence>

          {/* Vertical Icon-Only Control Rail */}
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col border border-white/25 bg-black/55 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setMode("globe")}
                aria-label="3D Globe view"
                title="3D Globe"
                className={`w-9 h-9 flex items-center justify-center transition-colors ${
                  mode === "globe"
                    ? "bg-white text-black"
                    : "text-white/75 hover:bg-white hover:text-black"
                }`}
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMode("radar")}
                aria-label="Radar Mesh view"
                title="Radar Mesh"
                className={`w-9 h-9 flex items-center justify-center border-t border-white/25 transition-colors ${
                  mode === "radar"
                    ? "bg-white text-black"
                    : "text-white/75 hover:bg-white hover:text-black"
                }`}
              >
                <Radar className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col border border-white/25 bg-black/55 backdrop-blur-sm">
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

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center text-white/50 text-xs md:text-sm tracking-widest font-bold uppercase mt-2"
        >
          ...and more on{" "}
          <a
            href="https://github.com/muhammadrehan-dev"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile of Muhammad Rehan"
            className="text-white hover:underline"
          >
            GitHub
          </a>{" "}
          or at{" "}
          <a
            href="https://7expertspk.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="7 Experts PK website"
            className="text-white hover:underline"
          >
            7ExpertsPK.com
          </a>
        </motion.div>
      </div>
    </Panel>
  );
}
