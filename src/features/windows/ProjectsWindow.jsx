import { useMemo, useState } from "react";
import MacWindow from "./MacWindow";
import {
  Search,
  ExternalLink,
  Code2,
  ArrowUpRight,
  BarChart3,
  Lock,
} from "lucide-react";
import { projects as portfolioProjects } from "../../data/projects.js";
import { developerProfile } from "../../data/developerProfile.js";
import { socialLinks } from "../../data/socialLinks.js";

const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  "React.js": "#61dafb",
  "React Native": "#61dafb",
  "Microsoft Power BI": "#f2c811",
};

const STATUS_LABELS = {
  completed: "Completed",
  "in-development": "In Development",
  prototype: "Prototype",
};

const CATEGORY_TABS = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI & ML" },
  { id: "fullstack", label: "Full Stack" },
  { id: "mobile", label: "Mobile" },
  { id: "analytics", label: "Analytics" },
];

const ProjectsWindow = ({
  windowName = "projects",
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return portfolioProjects
      .filter((project) => {
        const matchesQuery =
          !q ||
          project.name.toLowerCase().includes(q) ||
          (project.subtitle && project.subtitle.toLowerCase().includes(q)) ||
          project.description.toLowerCase().includes(q) ||
          project.technologies.some((t) => t.toLowerCase().includes(q));

        if (!matchesQuery) return false;
        if (selectedTag === "all") return true;
        return project.category === selectedTag;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return 0;
      });
  }, [searchQuery, selectedTag, sortBy]);

  const publicRepoCount = portfolioProjects.filter(
    (p) => p.visibility === "public" && p.githubUrl
  ).length;

  return (
    <MacWindow
      windowName={windowName}
      WindowState={WindowState}
      setWindowState={setWindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title={`Projects — ${developerProfile.name}`}
      initialWidth={880}
      initialHeight={560}
      initialX={220}
      initialY={70}
    >
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#10141a] text-[#e9edf3]">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2a313c] bg-[#141922] px-4 py-4 sm:px-6">
          <div>
            <p className="mb-1 text-xs text-[#8f9aaa]">
              GitHub · @{socialLinks.githubUsername}
            </p>
            <h1 className="text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
              Projects
            </h1>
            <p className="mt-1 text-sm text-[#9ba6b4]">
              AI systems, full-stack web apps, mobile apps, and data analytics.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-1 text-xs text-[#8f9aaa]">
              {portfolioProjects.length} projects · {publicRepoCount} public repos
            </span>
            <a
              href={socialLinks.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-[#d5defd] px-3 py-2 text-sm font-semibold text-[#19233a] transition-colors hover:bg-[#bdcbff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a6b7ff]"
            >
              <img
                src="/doc-icons/github.svg"
                alt=""
                className="h-3.5 w-3.5 brightness-0"
              />
              Profile
              <ArrowUpRight className="h-3 w-3 text-[#19233a]/70" />
            </a>
          </div>
        </header>

        <div className="flex flex-col gap-3 border-b border-[#2a313c] bg-[#121720] px-4 py-3 sm:flex-row sm:items-center sm:px-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f8a98]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or technologies"
              aria-label="Search projects"
              className="w-full rounded-lg border border-[#303a47] bg-[#171d26] py-2 pl-9 pr-3 text-sm text-[#e9edf3] outline-none transition focus:border-[#8097e7] focus:ring-2 focus:ring-[#8097e7]/20 placeholder:text-[#7f8a98]"
            />
          </div>

          <div className="flex min-w-0 items-center gap-4 overflow-x-auto sm:ml-auto">
            <div className="flex shrink-0 items-center gap-4">
              {CATEGORY_TABS.map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setSelectedTag(tab.id)}
                  aria-pressed={selectedTag === tab.id}
                  className={`whitespace-nowrap border-b-2 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a6b7ff] ${
                    selectedTag === tab.id
                      ? "border-[#9aacf5] font-semibold text-[#c1ceff]"
                      : "border-transparent text-[#9ba6b4] hover:text-[#e9edf3]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="shrink-0 rounded-lg border border-[#303a47] bg-[#171d26] px-2.5 py-2 text-xs text-[#c5ccd6] outline-none focus:border-[#8097e7]"
            >
              <option value="featured">Featured first</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Content Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6">
          {filteredProjects.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <img
                src="/doc-icons/projects.svg"
                alt=""
                className="mb-3 h-10 w-10"
              />
              <h3 className="text-base font-semibold text-[#dfe4ec]">
                No matching projects found
              </h3>
              <p className="mt-1 max-w-sm text-sm text-[#9ba6b4]">
                Try searching with a different keyword or resetting your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedTag("all");
                }}
                className="mt-4 rounded-lg border border-[#343d49] bg-[#1a2029] px-3 py-2 text-sm font-medium text-[#c1ceff] transition-colors hover:bg-[#252d38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a6b7ff]"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#29313b] border-y border-[#29313b]">
              {filteredProjects.map((project) => {
                const primaryTech = project.technologies[0] || "";
                const langColor = LANGUAGE_COLORS[primaryTech] || "#8b949e";
                const visibilityLabel =
                  project.visibility === "public"
                    ? "Public"
                    : project.visibility === "private"
                    ? "Private"
                    : project.reportUrl
                    ? "Power BI Report"
                    : null;

                return (
                  <article
                    key={project.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {project.reportUrl ? (
                          <BarChart3 className="h-4 w-4 shrink-0 text-[#f2c811]" />
                        ) : (
                          <Code2 className="h-4 w-4 shrink-0 text-[#8a98af]" />
                        )}
                        <h3
                          className="truncate text-sm font-semibold text-[#b8c7ff] sm:text-base"
                          title={project.name}
                        >
                          {project.name}
                        </h3>
                        {project.subtitle && (
                          <span className="text-xs text-[#8f9aaa]">
                            — {project.subtitle}
                          </span>
                        )}
                        {visibilityLabel && (
                          <span className="rounded-full border border-[#303a47] bg-[#171d26] px-2 py-0.5 text-[11px] text-[#9ba6b4]">
                            {visibilityLabel}
                          </span>
                        )}
                        {project.status && (
                          <span className="text-[11px] text-[#798493]">
                            {STATUS_LABELS[project.status] || project.status}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#a2adba]">
                        {project.description}
                      </p>
                      {project.technologies?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {project.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-[#2a313c] bg-[#141922] px-2 py-0.5 text-[11px] text-[#9ba6b4]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5 text-xs text-[#9ba6b4]">
                      {primaryTech && (
                        <span className="flex items-center gap-1.5 mr-1">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: langColor }}
                          />
                          {primaryTech}
                        </span>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          title={`View ${project.name} source on GitHub`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#343d49] bg-[#191f28] px-2.5 py-1.5 font-medium text-[#c4ccd7] transition-colors hover:bg-[#252d38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a6b7ff]"
                        >
                          <img
                            src="/doc-icons/github.svg"
                            alt=""
                            className="h-3 w-3"
                          />
                          Code
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          title={`Open ${project.name} live demo`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#343d49] bg-[#191f28] px-2.5 py-1.5 font-medium text-[#c4ccd7] transition-colors hover:bg-[#252d38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a6b7ff]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Live
                        </a>
                      )}
                      {project.reportUrl && (
                        <a
                          href={project.reportUrl}
                          target="_blank"
                          rel="noreferrer"
                          title={
                            project.requiresAuth
                              ? "Microsoft authentication or report access permission required"
                              : project.reportLabel || "View Power BI Report"
                          }
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#343d49] bg-[#191f28] px-2.5 py-1.5 font-medium text-[#c4ccd7] transition-colors hover:bg-[#252d38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a6b7ff]"
                        >
                          <Lock className="h-3 w-3" />
                          {project.reportLabel || "View Power BI Report"}
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Summary */}
        <div className="flex items-center justify-between border-t border-[#2a313c] bg-[#141922] px-4 py-2 text-xs text-[#8f9aaa]">
          <div className="flex items-center gap-2">
            <span>
              Showing {filteredProjects.length} of {portfolioProjects.length}{" "}
              projects
            </span>
          </div>
          <div className="hidden text-[11px] text-[#87919d] sm:block">
            {developerProfile.name} • Portfolio
          </div>
        </div>
      </div>
    </MacWindow>
  );
};

export default ProjectsWindow;
