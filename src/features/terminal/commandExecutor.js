import { developerProfile } from "../../data/developerProfile.js";
import { projects } from "../../data/projects.js";
import { skills } from "../../data/skills.js";
import { codingStats } from "../../data/codingStats.js";
import { socialLinks } from "../../data/socialLinks.js";
import { APP_CONFIG } from "../../config/appConfig.js";
import { getCommandById } from "./commandRegistry.js";
import { resolveIntent } from "./intentResolver.js";
import {
  createAmbiguousMenu,
  createMainMenu,
  createMoreCommandsMenu,
  createOpenAppMenu,
  createProjectsMenu,
  createRecoveryMenu,
} from "./terminalMenus.js";

function formatProjectDetail(project) {
  const lines = [
    `${project.name}${project.subtitle ? ` — ${project.subtitle}` : ""}`,
    project.description,
    `Stack: ${project.technologies.join(", ")}`,
  ];
  const links = [];
  if (project.githubUrl) {
    links.push({ label: "GitHub Repository", url: project.githubUrl });
  }
  if (project.liveUrl) {
    links.push({ label: "Live Demo", url: project.liveUrl });
  }
  if (project.reportUrl) {
    links.push({
      label: project.reportLabel || "Power BI Report",
      url: project.reportUrl,
    });
  }
  return { lines, links };
}

export function executeTerminalInput({
  rawInput,
  activeMenu,
  history = [],
  handlers = {},
}) {
  const resolution = resolveIntent(rawInput, activeMenu);

  if (resolution.type === "EMPTY") {
    return { lines: [], nextMenu: activeMenu, clear: false };
  }

  if (resolution.type === "UNSAFE" || resolution.type === "NEGATED") {
    return {
      lines: [resolution.message],
      nextMenu: activeMenu,
      clear: false,
    };
  }

  if (resolution.type === "INVALID_MENU_NUMBER") {
    return {
      lines: [
        `Invalid selection '${resolution.entered}'. Enter a number between 1 and ${resolution.max}, or type a command.`,
      ],
      nextMenu: activeMenu,
      clear: false,
    };
  }

  if (resolution.type === "OPEN_PROMPT") {
    return {
      lines: [],
      menu: createOpenAppMenu(),
      nextMenu: createOpenAppMenu(),
      clear: false,
    };
  }

  if (resolution.type === "AMBIGUOUS") {
    const menu = createAmbiguousMenu(resolution.candidates);
    return {
      lines: [],
      menu,
      nextMenu: menu,
      clear: false,
    };
  }

  if (resolution.type === "LOW_CONFIDENCE") {
    const menu = createRecoveryMenu();
    return {
      lines: ["Command not recognized."],
      menu,
      nextMenu: menu,
      clear: false,
    };
  }

  if (resolution.type === "MENU_SELECTION") {
    const item = resolution.item;
    if (item.actionType === "SHOW_MORE_MENU") {
      const menu = createMoreCommandsMenu();
      return { lines: [], menu, nextMenu: menu, clear: false };
    }
    if (item.actionType === "SHOW_MENU") {
      const menu = createMainMenu();
      return { lines: [], menu, nextMenu: menu, clear: false };
    }
    if (item.actionType === "OPEN_PROJECTS_WINDOW") {
      const opened = handlers.openWindow?.("projects") !== false;
      return {
        lines: [
          opened
            ? `Opening Projects (${projects.length} projects)...`
            : "Projects window is currently unavailable.",
        ],
        nextMenu: null,
        clear: false,
      };
    }
    if (item.actionType === "SELECT_PROJECT") {
      const project = projects.find((p) => p.id === item.projectId);
      if (!project) {
        return {
          lines: ["Selected project could not be found."],
          nextMenu: null,
          clear: false,
        };
      }
      const detail = formatProjectDetail(project);
      handlers.openWindow?.("projects");
      return {
        lines: detail.lines,
        links: detail.links,
        nextMenu: activeMenu,
        clear: false,
      };
    }
    if (item.commandId) {
      const cmd = getCommandById(item.commandId);
      if (cmd) {
        return runCommandEntry(cmd, { handlers, history });
      }
    }
  }

  if (resolution.type === "HIGH_CONFIDENCE") {
    return runCommandEntry(resolution.command, {
      handlers,
      history,
      recognizedViaFuzzy: resolution.recognizedViaFuzzy,
      directFact: resolution.directFact,
    });
  }

  return { lines: [], nextMenu: activeMenu, clear: false };
}

function runCommandEntry(
  entry,
  { handlers = {}, history = [], recognizedViaFuzzy = false, directFact = false }
) {
  const prefixLines = recognizedViaFuzzy ? [`Recognized: ${entry.label}`] : [];

  switch (entry.actionType) {
    case "CLEAR":
      return { lines: [], nextMenu: null, clear: true };

    case "SHOW_MENU": {
      const menu = createMainMenu();
      return { lines: [], menu, nextMenu: menu, clear: false };
    }

    case "OPEN_STORY": {
      const opened = handlers.openStory?.() !== false;
      return {
        lines: [
          ...prefixLines,
          opened
            ? "Opening My Journey..."
            : "My Journey is currently unavailable.",
        ],
        nextMenu: null,
        clear: false,
      };
    }

    case "OPEN_PROJECTS_MENU": {
      const menu = createProjectsMenu();
      return {
        lines: prefixLines,
        menu,
        nextMenu: menu,
        clear: false,
      };
    }

    case "OPEN_SETTINGS": {
      const opened = handlers.openSettings?.() !== false;
      return {
        lines: [
          ...prefixLines,
          opened
            ? "Opening Settings (Control Center)..."
            : "Settings is currently unavailable.",
        ],
        nextMenu: null,
        clear: false,
      };
    }

    case "START_TOUR": {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("portfolio:start-tour"));
      }
      return {
        lines: [...prefixLines, "Starting guided tour..."],
        nextMenu: null,
        clear: false,
      };
    }

    case "OPEN_FINDER": {
      const opened = handlers.openWindow?.("finder") !== false;
      if (opened && entry.targetFolderId && typeof window !== "undefined") {
        setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent("portfolio:open-finder", {
              detail: { folderId: entry.targetFolderId },
            })
          );
        }, 0);
      }
      return {
        lines: [
          ...prefixLines,
          opened
            ? `Opening ${entry.label}...`
            : "Finder is currently unavailable.",
        ],
        nextMenu: null,
        clear: false,
      };
    }

    case "OPEN_APP": {
      const opened = handlers.openWindow?.(entry.appId) !== false;
      return {
        lines: [
          ...prefixLines,
          opened
            ? `Opening ${entry.label}...`
            : `${entry.label} is currently unavailable.`,
        ],
        nextMenu: null,
        clear: false,
      };
    }

    case "SHOW_SKILLS":
      return {
        lines: [
          ...prefixLines,
          `Programming : ${skills.programming.join(", ")}`,
          `Frontend    : ${skills.frontend.join(", ")}`,
          `Mobile      : ${skills.mobile.join(", ")}`,
          `Backend     : ${skills.backend.join(", ")}`,
          `Databases   : ${skills.databases.join(", ")}`,
          `AI / ML     : ${skills.artificialIntelligence.join(", ")}`,
          `Analytics   : ${skills.analytics.join(", ")}`,
          `Tools       : ${skills.tools.join(", ")}`,
          `Deployment  : ${skills.deployment.join(", ")}`,
        ],
        nextMenu: null,
        clear: false,
      };

    case "SHOW_CODING_PROFILE":
      return {
        lines: [
          ...prefixLines,
          `${codingStats.problemsSolved} ${codingStats.platform} problems solved.`,
          ...(directFact
            ? []
            : [
              `Focus: ${codingStats.focus}`,
            ]),
        ],
        links: [{ label: "LeetCode Profile", url: socialLinks.leetcode }],
        nextMenu: null,
        clear: false,
      };

    case "SHOW_CGPA":
      return {
        lines: [
          ...prefixLines,
          developerProfile.education.cgpa,
          ...(directFact
            ? []
            : [
              `${developerProfile.education.degree} — ${developerProfile.education.college} (${developerProfile.education.graduation})`,
            ]),
        ],
        nextMenu: null,
        clear: false,
      };

    case "SHOW_EDUCATION":
      return {
        lines: [
          ...prefixLines,
          `${developerProfile.education.college} — ${developerProfile.education.location}`,
          `B.Tech, ${developerProfile.education.degree} (Graduation: ${developerProfile.education.graduation})`,
        ],
        nextMenu: null,
        clear: false,
      };

    case "SHOW_VERSION":
      return {
        lines: [
          ...prefixLines,
          `${APP_CONFIG.fullName} (${APP_CONFIG.terminalName})`,
          `Developer: ${developerProfile.name} — ${developerProfile.role}`,
        ],
        nextMenu: null,
        clear: false,
      };

    case "WHOAMI":
      return {
        lines: [
          ...prefixLines,
          `${developerProfile.name} — ${developerProfile.role}`,
        ],
        nextMenu: null,
        clear: false,
      };

    case "SHOW_HISTORY":
      return {
        lines:
          history.length === 0
            ? ["No commands in current session history."]
            : history.map((cmd, i) => `  ${i + 1}  ${cmd}`),
        nextMenu: null,
        clear: false,
      };

    case "SHOW_DATE":
      return {
        lines: [...prefixLines, new Date().toLocaleDateString()],
        nextMenu: null,
        clear: false,
      };

    case "SHOW_TIME":
      return {
        lines: [...prefixLines, new Date().toLocaleTimeString()],
        nextMenu: null,
        clear: false,
      };

    default:
      return { lines: prefixLines, nextMenu: null, clear: false };
  }
}
