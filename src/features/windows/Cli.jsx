import { useMemo } from "react";
import MacWindow from "./MacWindow";
import TerminalPackage from "react-console-emulator";
import { portfolio } from "../../data/portfolio.js";

const Terminal = TerminalPackage.default || TerminalPackage;

const MONO_STACK =
  'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

const Cli = ({
  windowName,
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
}) => {
  const openWindow = (name) => {
    setWindowState((state) => ({ ...state, [name]: true }));
    setActiveWindow?.(name);
    window.dispatchEvent(new CustomEvent("portfolio:restore-window", { detail: name }));
  };

  // Real macOS Terminal opens with "Last login: Sat Nov 14 10:22:31 on ttys001"
  const welcomeMessage = useMemo(() => {
    const now = new Date();
    const day = now.toDateString().slice(0, 10);
    const time = now.toLocaleTimeString("en-GB");
    return [
      `Last login: ${day} ${time} on ttys001`,
      "MATHANK — Developer Portfolio",
      "Type help, commands, or projects to get started.",
      "",
    ];
  }, []);

  const commands = {
    commands: {
      fn: () => `
Available commands:
• projects     - View all portfolio projects
• about        - Learn about ${portfolio.name}
• skills       - Technical skills & stack
• education    - College & academics
• open <app>   - Open app (projects, github, resume, note, spotify)
• contact      - Social links & email
• github       - Visit GitHub profile
• linkedin     - Visit LinkedIn
• leetcode     - Visit LeetCode profile
• clear        - Clear the terminal screen
`,
    },

    about: {
      fn: () => `${portfolio.name} — ${portfolio.role} (${portfolio.focus}). ${portfolio.status}.`,
    },

    skills: {
      fn: () => [
        ...portfolio.skills.programming,
        ...portfolio.skills.frontend,
        ...portfolio.skills.backend,
        ...portfolio.skills.databases,
        ...portfolio.skills.ai_ml,
      ].join(" • "),
    },

    education: {
      fn: () => `${portfolio.education.institution} | ${portfolio.education.degree}`,
    },

    projects: {
      fn: () => {
        openWindow("projects");
        const list = portfolio.projects
          .map((p, i) => `${i + 1}. ${p.title.padEnd(28, " ")} - ${p.tech.join(", ")}`)
          .join("\n");
        return `\n${portfolio.name}'s Projects:\n${list}\n\n[Opened Projects Window]\n`;
      },
    },

    open: {
      fn: (target) => {
        const app = (target || "").toLowerCase().trim();
        if (["projects", "project"].includes(app)) {
          openWindow("projects");
          return "Opening Projects window...";
        }
        if (["github", "git"].includes(app)) {
          openWindow("github");
          return "Opening GitHub window...";
        }
        if (["resume", "cv"].includes(app)) {
          openWindow("resume");
          return "Opening Resume window...";
        }
        if (["note", "notes"].includes(app)) {
          openWindow("note");
          return "Opening Notes window...";
        }
        if (["spotify", "music"].includes(app)) {
          openWindow("music");
          return "Opening Music window...";
        }
        return `Unknown application '${target}'. Try: open projects, open resume, open github, open note, open spotify`;
      },
    },

    techstack: {
      fn: () => `
Programming : ${portfolio.skills.programming.join(", ")}
Frontend    : ${portfolio.skills.frontend.join(", ")}
Backend     : ${portfolio.skills.backend.join(", ")}
Databases   : ${portfolio.skills.databases.join(", ")}
AI / ML     : ${portfolio.skills.ai_ml.join(", ")}
Tools       : ${portfolio.skills.tools.join(", ")}
`,
    },

    contact: {
      fn: () => `
Email    : ${portfolio.email}
GitHub   : ${portfolio.links.github}
LinkedIn : ${portfolio.links.linkedin}
LeetCode : ${portfolio.links.leetcode}
`,
    },

    github: {
      fn: () => {
        window.open(portfolio.links.github, "_blank");
        return "Opening GitHub profile in new tab...";
      },
    },

    linkedin: {
      fn: () => {
        window.open(portfolio.links.linkedin, "_blank");
        return "Opening LinkedIn profile in new tab...";
      },
    },

    leetcode: {
      fn: () => {
        window.open(portfolio.links.leetcode, "_blank");
        return "Opening LeetCode profile in new tab...";
      },
    },

    whoami: {
      fn: () => "mathankumar-k",
    },

    date: {
      fn: () => new Date().toLocaleDateString(),
    },

    time: {
      fn: () => new Date().toLocaleTimeString(),
    },
  };

  return (
    <MacWindow
      windowName={windowName}
      setWindowState={setWindowState}
      WindowState={WindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title="mathank — zsh — 80×24"
      initialWidth={720}
      initialHeight={460}
    >
      <div
        className="h-full w-full overflow-hidden"
        style={{
          background: "linear-gradient(180deg, rgba(30,30,33,0.86) 0%, rgba(16,16,18,0.92) 100%)",
          backdropFilter: "blur(40px) saturate(180%)",
          WebkitBackdropFilter: "blur(40px) saturate(180%)",
          boxShadow: "inset 0 0.5px 0 rgba(255,255,255,0.12)",
        }}
      >
        <Terminal
          commands={commands}
          welcomeMessage={welcomeMessage}
          promptLabel="mathank@portfolio ~ %"
          style={{
            height: "100%",
            minHeight: 0,
            maxHeight: "100%",
            width: "100%",
            backgroundColor: "transparent",
            color: "rgba(255,255,255,0.86)",
            fontFamily: MONO_STACK,
            fontSize: "12.5px",
            lineHeight: 1.55,
            padding: "14px 16px",
            borderRadius: 0,
            overflowY: "auto",
            scrollbarWidth: "thin",
            scrollbarColor: "rgba(255,255,255,0.2) transparent",
          }}
          contentStyle={{
            color: "rgba(255,255,255,0.86)",
            paddingLeft: 0,
          }}
          messageStyle={{
            color: "rgba(255,255,255,0.78)",
          }}
          promptLabelStyle={{
            color: "#30d158",
            fontWeight: 500,
          }}
          inputTextStyle={{
            color: "#ffffff",
            caretColor: "#ffffff",
          }}
        />
      </div>
    </MacWindow>
  );
};

export default Cli;
