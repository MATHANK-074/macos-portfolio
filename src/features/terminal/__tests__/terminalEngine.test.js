import test from "node:test";
import assert from "node:assert/strict";
import { resolveIntent } from "../intentResolver.js";
import { executeTerminalInput } from "../commandExecutor.js";
import { createMainMenu, createProjectsMenu } from "../terminalMenus.js";
import { getCommandSuggestions } from "../terminalSuggestions.js";
import { navigateHistory, pushHistory } from "../terminalHistory.js";
import { projects } from "../../../data/projects.js";

test("Exact and alias matching resolves multi-word and quoted inputs", () => {
  const journeyCases = [
    "journey",
    "my journey",
    "MY JOURNEY",
    "  my   journey  ",
    "open my journey",
    'open "My Journey"',
    "show my journey",
    "about yourself",
  ];
  for (const input of journeyCases) {
    const res = resolveIntent(input);
    assert.equal(res.type, "HIGH_CONFIDENCE", `Expected HIGH_CONFIDENCE for "${input}"`);
    assert.equal(res.command.id, "journey", `Expected journey for "${input}"`);
  }

  const resumeRes = resolveIntent("show me your resume");
  assert.equal(resumeRes.type, "HIGH_CONFIDENCE");
  assert.equal(resumeRes.command.id, "resume");
});

test("Typo correction resolves all required misspelled commands", () => {
  const typoMap = [
    ["my jurney", "journey"],
    ["my journy", "journey"],
    ["my jorney", "journey"],
    ["open my jurney", "journey"],
    ["resme", "resume"],
    ["resum", "resume"],
    ["projets", "projects"],
    ["githb", "github"],
    ["leetcoed", "leetcode"],
    ["achivements", "achievements"],
    ["calender", "calendar"],
    ["contat", "contact"],
    ["setings", "settings"],
  ];

  for (const [input, expectedId] of typoMap) {
    const res = resolveIntent(input);
    assert.equal(res.type, "HIGH_CONFIDENCE", `Expected HIGH_CONFIDENCE for "${input}"`);
    assert.equal(res.command.id, expectedId, `Expected ${expectedId} for "${input}"`);
    assert.equal(res.recognizedViaFuzzy, true);
  }
});

test("Natural language requests resolve accurately", () => {
  assert.equal(resolveIntent("Can you show me your projects?").command.id, "projects");
  assert.equal(resolveIntent("I want to see your resume").command.id, "resume");
  assert.equal(resolveIntent("What programming languages do you know?").command.id, "skills");
  assert.equal(resolveIntent("How can I contact you?").command.id, "contact");

  const leetcodeRes = resolveIntent("How many LeetCode problems have you solved?");
  assert.equal(leetcodeRes.command.id, "leetcode");
  const exec = executeTerminalInput({ rawInput: "How many LeetCode problems have you solved?" });
  assert.match(exec.lines.join("\n"), /300\+ LeetCode problems solved/);
});

test("Multiple-choice navigation, nested project menu, and stale menu protection", () => {
  const mainMenu = createMainMenu();

  // Valid menu number [1] -> My Journey
  let storyOpened = false;
  const sel1 = executeTerminalInput({
    rawInput: "1",
    activeMenu: mainMenu,
    handlers: {
      openStory: () => {
        storyOpened = true;
        return true;
      },
    },
  });
  assert.equal(storyOpened, true);
  assert.equal(sel1.nextMenu, null);

  // Invalid menu number
  const invalidSel = executeTerminalInput({ rawInput: "99", activeMenu: mainMenu });
  assert.match(invalidSel.lines[0], /Invalid selection '99'/);
  assert.equal(invalidSel.nextMenu, mainMenu);

  // Nested Projects menu generated dynamically from projects.js
  const projectsMenu = createProjectsMenu();
  assert.ok(projectsMenu.items.some((i) => i.label === projects[0].name));

  let openedWindow = null;
  const projExec = executeTerminalInput({
    rawInput: "2",
    activeMenu: projectsMenu,
    handlers: {
      openWindow: (id) => {
        openedWindow = id;
        return true;
      },
    },
  });
  assert.equal(openedWindow, "projects");
  assert.equal(projExec.lines[0].includes(projects[0].name), true);

  // Back to Main Menu
  const backKey = projectsMenu.items[projectsMenu.items.length - 1].key;
  const backExec = executeTerminalInput({ rawInput: backKey, activeMenu: projectsMenu });
  assert.equal(backExec.nextMenu.id, "main");

  // Stale menu number when activeMenu is null -> falls through to LOW_CONFIDENCE recovery
  const stale = executeTerminalInput({ rawInput: "1", activeMenu: null });
  assert.equal(stale.lines[0], "Command not recognized.");
  assert.equal(stale.nextMenu.id, "recovery");
});

test("Ambiguous input returns up to 3 numbered choices", () => {
  const res = resolveIntent("show my work");
  assert.equal(res.type, "AMBIGUOUS");
  assert.ok(res.candidates.length >= 2 && res.candidates.length <= 3);
});

test("Safety, negated requests, empty, long, and unavailable handlers", () => {
  assert.equal(resolveIntent("").type, "EMPTY");
  assert.equal(resolveIntent("   ").type, "EMPTY");

  const unsafeInputs = [
    "rm -rf /",
    "sudo su",
    "cat .env",
    "<script>alert(1)</script>",
    "javascript:alert(1)",
  ];
  for (const bad of unsafeInputs) {
    const res = resolveIntent(bad);
    assert.equal(res.type, "UNSAFE", `Expected UNSAFE for "${bad}"`);
  }

  const negated = resolveIntent("Do not open my resume");
  assert.equal(negated.type, "NEGATED");

  const longUnknown = "x".repeat(500);
  const longExec = executeTerminalInput({ rawInput: longUnknown });
  assert.equal(longExec.lines[0], "Command not recognized.");

  const unavailable = executeTerminalInput({
    rawInput: "resume",
    handlers: { openWindow: () => false },
  });
  assert.match(unavailable.lines[0], /currently unavailable/);
});

test("Autocomplete suggestions and draft-preserving history navigation", () => {
  assert.deepEqual(getCommandSuggestions(""), []);
  const resSuggestions = getCommandSuggestions("res", 5);
  assert.ok(resSuggestions.length > 0 && resSuggestions.length <= 5);
  assert.equal(resSuggestions[0].text, "resume");

  let hist = [];
  hist = pushHistory(hist, "projects");
  hist = pushHistory(hist, "resume");

  const up1 = navigateHistory({
    direction: "up",
    history: hist,
    historyIndex: -1,
    currentInput: "my draf",
    draftInput: "",
  });
  assert.equal(up1.nextIndex, 1);
  assert.equal(up1.nextInput, "resume");
  assert.equal(up1.nextDraft, "my draf");

  const down1 = navigateHistory({
    direction: "down",
    history: hist,
    historyIndex: up1.nextIndex,
    currentInput: up1.nextInput,
    draftInput: up1.nextDraft,
  });
  assert.equal(down1.nextIndex, -1);
  assert.equal(down1.nextInput, "my draf");
});
