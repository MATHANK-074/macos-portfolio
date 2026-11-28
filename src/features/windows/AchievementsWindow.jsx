import React from "react";
import { Code2, ShieldCheck, Sprout, Trophy } from "lucide-react";
import MacWindow from "./MacWindow";

const ACHIEVEMENTS = [
  {
    title: "First Prize — CROP CARE CREW",
    detail: "Project presentation / Smart Agriculture project.",
    tag: "First Prize",
    icon: Trophy,
  },
  {
    title: "Hackathon Winner — AI-powered Cybersecurity in Healthcare",
    detail: "Built an AI-based cybersecurity solution for healthcare.",
    tag: "Hackathon Winner",
    icon: ShieldCheck,
  },
  {
    title: "First Prize — Project Presentation",
    detail: "CROP CARE CREW / Smart Agric Care Crew.",
    tag: "First Prize",
    icon: Sprout,
  },
  {
    title: "250+ LeetCode Problems Solved",
    detail: "DSA and competitive problem-solving practice.",
    tag: "DSA Practice",
    icon: Code2,
  },
];

const CERTIFICATIONS = [
  {
    title: "Deep Learning",
    issuer: "HCL Technologies",
  },
  {
    title: "Machine Learning for Earth System Science",
    issuer: "NPTEL",
  },
  {
    title: "User Centric HCI",
    issuer: "NPTEL",
  },
  {
    title: "Database Management System",
    issuer: "Infosys Springboard",
  },
];

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", sans-serif';

const TILE_GRADIENTS = [
  "linear-gradient(180deg, #ffd25a 0%, #f59e0b 100%)",
  "linear-gradient(180deg, #4aa8ff 0%, #0a64e8 100%)",
  "linear-gradient(180deg, #5fe08a 0%, #1fa855 100%)",
  "linear-gradient(180deg, #a78bfa 0%, #6d28d9 100%)",
];

const IconTile = ({ icon: Icon, gradient, size = 36, iconSize = 18 }) => (
  <div
    aria-hidden="true"
    className="flex shrink-0 items-center justify-center rounded-[10px] text-white"
    style={{
      width: size,
      height: size,
      background: gradient,
      boxShadow:
        "inset 0 0.5px 0 rgba(255,255,255,0.55), 0 0 0 0.5px rgba(0,0,0,0.25), 0 1px 3px rgba(0,0,0,0.3)",
    }}
  >
    <Icon size={iconSize} strokeWidth={2.2} />
  </div>
);

const AchievementsWindow = ({
  windowName,
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
}) => {
  return (
    <MacWindow
      windowName={windowName}
      setWindowState={setWindowState}
      WindowState={WindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title="Achievements — MATHANK"
      initialWidth={740}
      initialHeight={580}
    >
      <div
        className="h-full overflow-y-auto p-5 text-white sm:p-7"
        style={{
          fontFamily: FONT_STACK,
          background:
            "radial-gradient(90% 60% at 100% 0%, rgba(245,158,11,0.10) 0%, rgba(245,158,11,0) 60%), linear-gradient(180deg, #15171d 0%, #0d1015 100%)",
        }}
      >
        <div className="mx-auto max-w-2xl space-y-6">
          <header className="flex items-center gap-4">
            <img
              src="/doc-icons/achievements.svg"
              alt=""
              className="h-12 w-12 shrink-0 rounded-[12px] object-contain"
            />
            <div className="min-w-0">
              <h1 className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] sm:text-[30px]">
                Achievements
              </h1>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/50">
                MATHANK · Awards, hackathons, and milestones
              </p>
            </div>
          </header>

          {/* Section 1: Achievements */}
          <section aria-labelledby="achievements-heading">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2
                id="achievements-heading"
                className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-white/60"
              >
                <Trophy size={14} className="text-amber-400" aria-hidden="true" />
                Achievements
              </h2>
              <span className="text-[12px] text-white/40">{ACHIEVEMENTS.length} items</span>
            </div>

            <div className="divide-y divide-white/[0.08] overflow-hidden rounded-[16px] bg-white/[0.055] shadow-[inset_0_0.5px_0_rgba(255,255,255,0.08)] ring-1 ring-inset ring-white/[0.09]">
              {ACHIEVEMENTS.map(({ title, detail, tag, icon }, index) => (
                <article key={title} className="flex items-start gap-3.5 px-4 py-3.5">
                  <IconTile icon={icon} gradient={TILE_GRADIENTS[index % TILE_GRADIENTS.length]} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <h3 className="text-[14px] font-semibold leading-snug tracking-[-0.01em] text-white">
                        {title}
                      </h3>
                      <span className="shrink-0 rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[11px] font-medium text-white/70 ring-1 ring-inset ring-white/[0.08]">
                        {tag}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-white/60">{detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </MacWindow>
  );
};

export default AchievementsWindow;
