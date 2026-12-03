"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Code2, Database, Layers, Shield, X } from "lucide-react";
import { Panel } from "../Panel";
import { SkillGroup, SkillNode, skillNodes } from "@/data/skills";

type SkillFilter = "all" | SkillGroup;

const filterOptions: Array<{
  id: SkillFilter;
  label: string;
  icon: typeof Layers;
}> = [
  { id: "all", label: "All Skills", icon: Layers },
  { id: "dev", label: "Languages & Frameworks", icon: Code2 },
  { id: "infra", label: "Databases, DevOps & Architecture", icon: Database },
  { id: "security", label: "Cybersecurity & Tools", icon: Shield },
];

export function SkillsPanel() {
  const [filter, setFilter] = useState<SkillFilter>("all");
  const [selectedSkill, setSelectedSkill] = useState<SkillNode | null>(null);

  useEffect(() => {
    if (!selectedSkill) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setSelectedSkill(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [selectedSkill]);

  const visibleSkills =
    filter === "all"
      ? skillNodes
      : skillNodes.filter((skill) => skill.group === filter);

  const relatedSkills = selectedSkill
    ? selectedSkill.related
        .map((id) => skillNodes.find((s) => s.id === id))
        .filter((s): s is SkillNode => Boolean(s))
    : [];

  return (
    <Panel id="skills" index={3} bgImage="/media/skills-bg.jpg">
      <div className="max-w-6xl w-full relative pr-12 md:pr-14">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-3xl sm:text-5xl md:text-7xl font-black mb-8 md:mb-14"
        >
          SKILLS &amp; EXPERTISE
        </motion.h2>

        <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-2 sm:gap-x-4 sm:gap-y-3 md:gap-x-6 md:gap-y-4 mt-4 md:mt-8">
          {visibleSkills.map((skill, i) => {
            const rotation = (i % 2 === 0 ? 1 : -1) * (i % 4) * 3;
            const isSelected = selectedSkill?.id === skill.id;
            return (
              <motion.button
                key={skill.id}
                type="button"
                onClick={() => setSelectedSkill(skill)}
                initial={{ opacity: 0, scale: 0.5, rotate: rotation }}
                animate={{
                  opacity: 1,
                  scale: isSelected ? 1.15 : 1,
                  rotate: isSelected ? 0 : rotation,
                  color: isSelected ? "#ffffff" : "rgba(255, 255, 255, 0.4)",
                }}
                whileHover={{ scale: 1.25, rotate: 0, zIndex: 20, color: "#ffffff" }}
                whileTap={{ scale: 1.25, rotate: 0, zIndex: 20, color: "#ffffff" }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(i * 0.02, 0.45),
                  scale: { type: "spring", stiffness: 400, damping: 20 },
                }}
                className={`font-black cursor-pointer uppercase tracking-wider transition-colors whitespace-nowrap ${
                  filter === "all"
                    ? "text-base sm:text-xl md:text-3xl lg:text-4xl"
                    : "text-xl sm:text-3xl md:text-4xl lg:text-5xl"
                }`}
                style={{
                  transformOrigin: "center",
                }}
              >
                {skill.name}
              </motion.button>
            );
          })}
        </div>

        {/* Vertical Icon-Only Domain Filter Rail */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col border border-white/25 bg-black/55 backdrop-blur-sm">
          {filterOptions.map((opt, idx) => {
            const Icon = opt.icon;
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                aria-label={opt.label}
                title={opt.label}
                className={`w-9 h-9 flex items-center justify-center transition-colors ${
                  idx > 0 ? "border-t border-white/25" : ""
                } ${
                  active
                    ? "bg-white text-black"
                    : "text-white/75 hover:bg-white hover:text-black"
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Modest Floating Skill Detail Popup */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            key="skill-modal-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSkill(null)}
            onWheel={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-auto"
          >
            <motion.div
              key={selectedSkill.id}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm border border-white/25 bg-black/90 backdrop-blur-md p-5 shadow-[0_12px_40px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-start justify-between gap-3 mb-2.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-black bg-white px-2 py-0.5">
                  {selectedSkill.category}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  aria-label="Close skill details"
                  className="border border-white/25 p-1 text-white/70 hover:bg-white hover:text-black transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <h3 className="text-2xl font-black uppercase tracking-tight mb-2">
                {selectedSkill.name}
              </h3>

              <p className="text-white/80 text-xs sm:text-sm leading-relaxed mb-4">
                {selectedSkill.summary}
              </p>

              {relatedSkills.length > 0 && (
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-white/45 mb-2">
                    Connected Stack
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {relatedSkills.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => setSelectedSkill(rel)}
                        className="text-[10px] font-bold uppercase tracking-wider border border-white/25 bg-white/5 hover:bg-white hover:text-black px-2 py-0.5 text-white/90 transition-colors"
                      >
                        {rel.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Panel>
  );
}
