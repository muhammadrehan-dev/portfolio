"use client";

import { motion } from "framer-motion";
import { Panel } from "../Panel";

export function AboutPanel() {
  return (
    <Panel id="about" index={1} bgImage="/media/about-bg.jpg">
      <div className="max-w-5xl">
        <motion.h2 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-2xl sm:text-4xl md:text-6xl font-black mb-4 md:mb-8"
        >
          Developer by day, <br className="hidden md:block" />
          <span className="text-white/50">Security analyst by instinct.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-base sm:text-xl md:text-2xl text-white/80 mb-8 md:mb-16 max-w-3xl leading-relaxed"
        >
          BS Cybersecurity student at Dawood University of Engineering &amp; Technology (DUET), Karachi.
          From a simple <code className="text-white">index.html</code> to enterprise ERPs, encrypted messaging, .NET desktop systems, Linux VPS infrastructure, and my custom Intrusion Detection System (<strong className="text-white">SOCPulse</strong>) — also known as <strong className="text-white">CH4 Ezio</strong>.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          viewport={{ once: true }}
          className="mb-8 md:mb-12"
        >
          <a
            href="https://blog.muhammadrehan-dev.me"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Read more articles on Muhammad Rehan's Blog"
            className="inline-flex items-center gap-2 group border border-white/20 bg-black/40 hover:bg-white hover:text-black px-4 py-2.5 md:px-5 md:py-3 transition-colors duration-300 text-xs md:text-sm font-bold tracking-widest uppercase"
          >
            <span>Read more at my Blog</span>
            <span className="transform transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5">
              ↗
            </span>
          </a>
        </motion.div>

        <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] -mx-5 px-5 md:mx-0 md:px-0">
          <div className="animate-marquee gap-4 md:gap-8">
            {[
              {
                title: "Full-Stack & Enterprise",
                desc: "Laravel, Next.js, React, Flutter, .NET & WPF — from WordPress roots to production ERPs, SaaS portals, and mobile apps.",
              },
              {
                title: "Cybersecurity & IDS",
                desc: "Web app security, IDOR & broken access control, bug bounty research, VAPT, and building SOCPulse IDS for Linux VPS.",
              },
              {
                title: "DevOps & Infrastructure",
                desc: "Docker, CI/CD pipelines, Linux VPS hardening, Fail2ban, automated 30-day GitHub backups, and log monitoring.",
              },
              {
                title: "Beyond Software",
                desc: "Computer architecture, digital electronics, ESP32 & Raspberry Pi, robotics, agentic AI, astronomy, and chess.",
              },
              {
                title: "Full-Stack & Enterprise",
                desc: "Laravel, Next.js, React, Flutter, .NET & WPF — from WordPress roots to production ERPs, SaaS portals, and mobile apps.",
              },
              {
                title: "Cybersecurity & IDS",
                desc: "Web app security, IDOR & broken access control, bug bounty research, VAPT, and building SOCPulse IDS for Linux VPS.",
              },
              {
                title: "DevOps & Infrastructure",
                desc: "Docker, CI/CD pipelines, Linux VPS hardening, Fail2ban, automated 30-day GitHub backups, and log monitoring.",
              },
              {
                title: "Beyond Software",
                desc: "Computer architecture, digital electronics, ESP32 & Raspberry Pi, robotics, agentic AI, astronomy, and chess.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="w-[280px] md:w-[320px] shrink-0 p-4 md:p-6 border border-white/20 bg-black/40"
              >
                <h3 className="text-base md:text-xl font-bold mb-2 md:mb-3">{item.title}</h3>
                <p className="text-white/60 text-xs md:text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}
