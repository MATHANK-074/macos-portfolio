import { projects } from "../../data/projects.js";

export function createMainMenu() {
  return {
    id: "main",
    title: "Explore my portfolio using the options below.",
    subtitle: "Click an option, enter its number, or type a command.",
    items: [
      { key: "1", label: "My Journey", commandId: "journey" },
      { key: "2", label: "Projects", commandId: "projects" },
      { key: "3", label: "Technical Skills", commandId: "skills" },
      { key: "4", label: "Resume", commandId: "resume" },
      { key: "5", label: "GitHub", commandId: "github" },
      { key: "6", label: "Coding Profile", commandId: "leetcode" },
      { key: "7", label: "Achievements", commandId: "achievements" },
      { key: "8", label: "Contact", commandId: "contact" },
      { key: "9", label: "More Commands", actionType: "SHOW_MORE_MENU" },
    ],
  };
}

export function createMoreCommandsMenu() {
  return {
    id: "more",
    title: "More commands & applications:",
    items: [
      { key: "1", label: "Developer Notes", commandId: "notes" },
      { key: "2", label: "Calendar", commandId: "calendar" },
      { key: "3", label: "Settings (Wallpaper)", commandId: "settings" },
      { key: "4", label: "Ask MATHAN AI", commandId: "ai" },
      { key: "5", label: "Recruiter Hub", commandId: "recruiter-hub" },
      { key: "6", label: "GitHub Stats", commandId: "stats" },
      { key: "7", label: "Finder (Files)", commandId: "finder" },
      { key: "8", label: "Back to Main Menu", actionType: "SHOW_MENU" },
    ],
  };
}

export function createProjectsMenu() {
  const featured = projects.slice(0, 6);
  const items = [
    { key: "1", label: "View All Projects", actionType: "OPEN_PROJECTS_WINDOW" },
    ...featured.map((project, idx) => ({
      key: String(idx + 2),
      label: project.name,
      actionType: "SELECT_PROJECT",
      projectId: project.id,
    })),
    {
      key: String(featured.length + 2),
      label: "Back to Main Menu",
      actionType: "SHOW_MENU",
    },
  ];

  return {
    id: "projects",
    title: "Select a project option:",
    items,
  };
}

export function createOpenAppMenu() {
  return {
    id: "open-app",
    title: "Which application would you like to open?",
    items: [
      { key: "1", label: "Finder", commandId: "finder" },
      { key: "2", label: "My Journey", commandId: "journey" },
      { key: "3", label: "Projects", commandId: "projects" },
      { key: "4", label: "Resume", commandId: "resume" },
      { key: "5", label: "GitHub", commandId: "github" },
      { key: "6", label: "Notes", commandId: "notes" },
      { key: "7", label: "Calendar", commandId: "calendar" },
      { key: "8", label: "Contact", commandId: "contact" },
      { key: "9", label: "Back to Main Menu", actionType: "SHOW_MENU" },
    ],
  };
}

export function createAmbiguousMenu(candidates = []) {
  return {
    id: "ambiguous",
    title: "Which application did you mean?",
    subtitle: "Select a number or enter another command.",
    items: candidates.slice(0, 3).map((c, idx) => ({
      key: String(idx + 1),
      label: c.label,
      commandId: c.id,
    })),
  };
}

export function createRecoveryMenu() {
  return {
    id: "recovery",
    title: "Try one of these:",
    items: [
      { key: "1", label: "My Journey", commandId: "journey" },
      { key: "2", label: "Projects", commandId: "projects" },
      { key: "3", label: "Resume", commandId: "resume" },
      { key: "4", label: "Show All Commands", actionType: "SHOW_MENU" },
    ],
  };
}
