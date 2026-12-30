import { useState } from "react";
import MacWindow from "./MacWindow";
import { ArrowUpRight, Check } from "lucide-react";
import { developerProfile } from "../../data/developerProfile.js";
import { codingStats } from "../../data/codingStats.js";
import { projects } from "../../data/projects.js";
import { socialLinks } from "../../data/socialLinks.js";
import { resumeConfig } from "../../data/resume.js";
import {
  buildCandidateSummary,
  recruiterProfile,
} from "../../data/recruiterProfile.js";

const STATUS_LABELS = {
  completed: "Completed",
  "in-development": "In Development",
  prototype: "Prototype",
};

const CAPABILITY_GROUPS = [
  {
    label: "Programming",
    items: "C, Java, Python, JavaScript, SQL",
  },
  {
    label: "Full Stack & Mobile",
    items: "React.js, React Native, Expo, Node.js, Express.js",
  },
  {
    label: "Databases",
    items: "MySQL, MongoDB, SQLite",
  },
  {
    label: "Artificial Intelligence",
    items: "Machine Learning, Computer Vision, RAG, Agentic AI",
  },
];

const CAREER_INTERESTS = [
  "Software Development",
  "Artificial Intelligence and Machine Learning",
  "Backend Development",
  "Full Stack Development",
];

const RecruiterHubWindow = ({
  windowName = "recruiter-hub",
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
}) => {
  const [copyStatus, setCopyStatus] = useState("idle"); // "idle" | "copied" | "error"
  const [resumeStatus, setResumeStatus] = useState("");

  const openApp = (target) => {
    setWindowState?.((prev) => ({ ...prev, [target]: true }));
    setActiveWindow?.(target);
    window.dispatchEvent(
      new CustomEvent("portfolio:restore-window", { detail: target })
    );
  };

  const featuredProjects = recruiterProfile.featuredProjectIds
    .map((id) => projects.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 3);

  const handleCopySummary = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        setCopyStatus("error");
        return;
      }
      await navigator.clipboard.writeText(buildCandidateSummary());
      setCopyStatus("copied");
      setTimeout(() => setCopyStatus("idle"), 2400);
    } catch {
      setCopyStatus("error");
      setTimeout(() => setCopyStatus("idle"), 2600);
    }
  };

  const handleDownloadResume = async () => {
    setResumeStatus("");
    try {
      const res = await fetch(resumeConfig.url, {
        method: "HEAD",
        cache: "no-store",
      });
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.toLowerCase().includes("pdf")) {
        setResumeStatus(
          `${resumeConfig.filename} is currently unavailable for download.`
        );
        return;
      }
      const link = document.createElement("a");
      link.href = resumeConfig.url;
      link.download = resumeConfig.filename;
      link.rel = "noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setResumeStatus("Unable to verify resume file for download.");
    }
  };

  return (
    <MacWindow
      windowName={windowName}
      WindowState={WindowState}
      setWindowState={setWindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title="Recruiter Hub — MATHANKUMAR K"
      initialWidth={920}
      initialHeight={600}
      initialX={180}
      initialY={50}
    >
      <div className="recruiter-hub light-scrollbar h-full w-full overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-[760px] space-y-7">
          {/* 1. Candidate Introduction */}
          <header className="space-y-3">
            <div className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--rh-slate)]">
              <img
                src="/icons/recruiter-hub.png"
                alt="Recruiter Hub"
                className="h-7 w-7 shrink-0 object-contain"
              />
              <span>Open to internship opportunities</span>
            </div>

            <h1 className="text-[clamp(2rem,5.5cqw,3rem)] font-bold leading-[1.02] tracking-[-0.025em] text-[var(--rh-ink)]">
              MATHANKUMAR K.
            </h1>

            <p className="text-[16px] font-medium leading-snug text-[var(--rh-ink)] sm:text-[18px]">
              {developerProfile.role}
            </p>

            <p className="rh-serif max-w-[60ch] text-[16px] leading-[1.6] text-[var(--rh-slate)] sm:text-[17px]">
              Artificial Intelligence &amp; Data Science undergraduate building
              intelligent systems, full-stack applications and reliable software
              solutions for real-world problems.
            </p>
          </header>

          {/* 2. Primary Recruiter Actions */}
          <section aria-label="Primary recruiter actions" className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openApp("resume")}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-[#12161D] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#232936] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3EF2]"
              >
                View Resume
              </button>
              <button
                type="button"
                onClick={handleDownloadResume}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-[rgba(18,22,29,0.22)] bg-transparent px-5 text-[13.5px] font-medium text-[var(--rh-ink)] transition-colors hover:border-[var(--rh-ink)] hover:bg-[rgba(18,22,29,0.04)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3EF2]"
              >
                Download CV
              </button>
              <button
                type="button"
                onClick={() => openApp("contact")}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-[rgba(18,22,29,0.16)] bg-transparent px-4 text-[13.5px] font-medium text-[var(--rh-ink)] transition-colors hover:border-[var(--rh-ink)] hover:bg-[rgba(18,22,29,0.04)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3EF2]"
              >
                Contact Me
              </button>
            </div>
            {resumeStatus && (
              <p role="status" className="rh-serif text-[13.5px] text-[#9a3412]">
                {resumeStatus}
              </p>
            )}
          </section>

          {/* 3. Borderless Statistics Row */}
          <section
            aria-label="Key statistics"
            className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6"
          >
            <div className="border-t border-[var(--rh-rule)] pt-4">
              <div className="text-[32px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[var(--rh-ink)] sm:text-[38px]">
                {developerProfile.education.cgpa}
              </div>
              <p className="rh-serif mt-2 text-[14px] text-[var(--rh-slate)]">
                CGPA
              </p>
            </div>

            <div className="border-t border-[var(--rh-rule)] pt-4">
              <div className="text-[32px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[var(--rh-ink)] sm:text-[38px]">
                {developerProfile.education.graduation}
              </div>
              <p className="rh-serif mt-2 text-[14px] text-[var(--rh-slate)]">
                Expected graduation
              </p>
            </div>

            <div className="border-t border-[var(--rh-rule)] pt-4">
              <div className="text-[32px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-[var(--rh-ink)] sm:text-[38px]">
                {codingStats.problemsSolved}
              </div>
              <p className="rh-serif mt-2 text-[14px] text-[var(--rh-slate)]">
                LeetCode problems solved
              </p>
            </div>
          </section>

          {/* 4. Education */}
          <section
            aria-labelledby="rh-education-heading"
            className="border-t border-[var(--rh-rule)] pt-6"
          >
            <h2
              id="rh-education-heading"
              className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--rh-slate)]"
            >
              Education
            </h2>
            <div className="mt-3 space-y-1">
              <p className="text-[19px] font-semibold leading-snug text-[var(--rh-ink)]">
                {developerProfile.education.college}
              </p>
              <p className="rh-serif text-[16px] text-[var(--rh-ink)]">
                B.Tech — {developerProfile.education.degree}
              </p>
              <p className="rh-serif text-[14.5px] text-[var(--rh-slate)]">
                2024–{developerProfile.education.graduation} ·{" "}
                {developerProfile.education.location}
              </p>
            </div>
          </section>

          {/* 5. Technical Capabilities */}
          <section
            aria-labelledby="rh-skills-heading"
            className="border-t border-[var(--rh-rule)] pt-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="rh-skills-heading"
                className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--rh-slate)]"
              >
                Technical Capabilities
              </h2>
              <button
                type="button"
                onClick={() => openApp("note")}
                className="rh-link cursor-pointer text-[13px] font-medium text-[var(--rh-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B3EF2]"
              >
                Full profile in Notes
              </button>
            </div>

            <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {CAPABILITY_GROUPS.map((group) => (
                <div key={group.label}>
                  <h3 className="text-[14.5px] font-semibold text-[var(--rh-ink)]">
                    {group.label}
                  </h3>
                  <p className="rh-serif mt-1 text-[15px] leading-[1.55] text-[var(--rh-slate)]">
                    {group.items}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Selected Projects */}
          <section aria-labelledby="rh-projects-heading" className="pt-1">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="rh-projects-heading"
                className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--rh-slate)]"
              >
                Selected Projects
              </h2>
              <button
                type="button"
                onClick={() => openApp("projects")}
                className="rh-link cursor-pointer text-[13px] font-medium text-[var(--rh-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B3EF2]"
              >
                View all projects ({projects.length})
              </button>
            </div>

            <div className="border-b border-[var(--rh-rule)]">
              {featuredProjects.map((project) => (
                <article
                  key={project.id}
                  className="border-t border-[var(--rh-rule)] py-4 transition-colors hover:bg-[rgba(18,22,29,0.025)]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="text-[18px] font-semibold text-[var(--rh-ink)]">
                        {project.name}
                      </h3>
                      {project.subtitle && (
                        <span className="rh-serif text-[14px] text-[var(--rh-slate)]">
                          — {project.subtitle}
                        </span>
                      )}
                    </div>
                    <span className="text-[12px] font-medium text-[var(--rh-slate)]">
                      {STATUS_LABELS[project.status] || project.status}
                    </span>
                  </div>

                  <p className="rh-serif mt-1.5 text-[15.5px] leading-[1.55] text-[var(--rh-slate)]">
                    {project.description}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[12.5px] text-[var(--rh-slate)]">
                      {project.technologies.join(" · ")}
                    </p>
                    <button
                      type="button"
                      onClick={() => openApp("projects")}
                      className="rh-link inline-flex shrink-0 cursor-pointer items-center gap-1 text-[13px] font-medium text-[var(--rh-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B3EF2]"
                    >
                      View Project
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 7. Career Interests */}
          <section aria-labelledby="rh-interests-heading" className="pt-1">
            <h2
              id="rh-interests-heading"
              className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[var(--rh-slate)]"
            >
              Career Interests
            </h2>
            <p className="rh-serif mt-2 text-[15.5px] leading-[1.6] text-[var(--rh-ink)]">
              {CAREER_INTERESTS.join(" · ")}
            </p>
          </section>

          {/* 8. Secondary Contact Actions */}
          <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--rh-rule)] pt-5 text-[14px] font-medium text-[var(--rh-ink)]">
            <a
              href={socialLinks.github}
              target="_blank"
              rel="noreferrer"
              className="rh-link inline-flex items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B3EF2]"
            >
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={socialLinks.linkedin}
              target="_blank"
              rel="noreferrer"
              className="rh-link inline-flex items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B3EF2]"
            >
              LinkedIn
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopySummary}
              className="rh-link inline-flex cursor-pointer items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B3EF2]"
            >
              {copyStatus === "copied" && (
                <Check className="h-3.5 w-3.5 text-[#1f8b4c]" aria-hidden="true" />
              )}
              {copyStatus === "copied"
                ? "Candidate summary copied"
                : copyStatus === "error"
                ? "Clipboard unavailable"
                : "Copy Candidate Summary"}
            </button>
          </footer>
        </div>
      </div>
    </MacWindow>
  );
};

export default RecruiterHubWindow;
