import { Award, Code2, ExternalLink, GitBranch, ShieldCheck, Sparkles, Trophy } from "lucide-react";
import MacWindow from "./MacWindow";
import { achievements } from "../../data/achievements.js";

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", sans-serif';

const TILE_GRADIENTS = [
  "linear-gradient(180deg, #ffd25a 0%, #f59e0b 100%)",
  "linear-gradient(180deg, #4aa8ff 0%, #0a64e8 100%)",
  "linear-gradient(180deg, #5fe08a 0%, #1fa855 100%)",
  "linear-gradient(180deg, #a78bfa 0%, #6d28d9 100%)",
  "linear-gradient(180deg, #64d2ff 0%, #0284c7 100%)",
];

const CATEGORY_ICONS = {
  "Coding Milestone": Code2,
  "Project Award": Trophy,
  "Hackathon Award": ShieldCheck,
  "Hackathon Milestone": Sparkles,
  "Developer Recognition": GitBranch,
};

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
      title="Achievements — MATHAN"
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
                MATHANKUMAR K · Verified awards, hackathons, and coding milestones
              </p>
            </div>
          </header>

          <section aria-labelledby="achievements-heading">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2
                id="achievements-heading"
                className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-white/60"
              >
                <Trophy size={14} className="text-amber-400" aria-hidden="true" />
                Achievements
              </h2>
              <span className="text-[12px] text-white/40">{achievements.length} items</span>
            </div>

            <div className="divide-y divide-white/[0.08] overflow-hidden rounded-[16px] bg-white/[0.055] shadow-[inset_0_0.5px_0_rgba(255,255,255,0.08)] ring-1 ring-inset ring-white/[0.09]">
              {achievements.map((item, index) => {
                const Icon = CATEGORY_ICONS[item.category] || Award;
                return (
                  <article key={item.id} className="flex items-start gap-3.5 px-4 py-3.5">
                    <IconTile
                      icon={Icon}
                      gradient={TILE_GRADIENTS[index % TILE_GRADIENTS.length]}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <h3 className="text-[14px] font-semibold leading-snug tracking-[-0.01em] text-white">
                          {item.title}
                        </h3>
                        <span className="shrink-0 self-start rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[11px] font-medium text-white/70 ring-1 ring-inset ring-white/[0.08]">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-white/60">
                        {item.description}
                      </p>
                      {(item.date || item.verificationUrl || item.certificateUrl) && (
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px]">
                          {item.date && <span className="text-white/45">{item.date}</span>}
                          {item.verificationUrl && (
                            <a
                              href={item.verificationUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#64b0ff] hover:text-[#9ccbff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                            >
                              Verify profile
                              <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          )}
                          {item.certificateUrl && (
                            <a
                              href={item.certificateUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#64b0ff] hover:text-[#9ccbff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                            >
                              View certificate
                              <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </MacWindow>
  );
};

export default AchievementsWindow;
