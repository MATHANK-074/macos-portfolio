import test from "node:test";
import assert from "node:assert/strict";
import {
  TOUR_STATUS,
  TOUR_STEPS,
  computeTourLayout,
  getTourStatus,
  saveTourStatus,
} from "../tourSteps.js";
import { executeTerminalInput } from "../../terminal/commandExecutor.js";

test("Guided tour has exactly 3 steps in the approved order", () => {
  assert.equal(TOUR_STEPS.length, 3);
  assert.deepEqual(
    TOUR_STEPS.map((s) => s.id),
    ["my-journey", "projects", "resume"]
  );
  assert.deepEqual(
    TOUR_STEPS.map((s) => s.progress),
    ["1/3", "2/3", "3/3"]
  );
  assert.equal(TOUR_STEPS[0].instruction, "Discover who I am and how my journey began.");
  assert.equal(
    TOUR_STEPS[1].instruction,
    "Explore the ideas I've turned into real-world applications."
  );
  assert.equal(TOUR_STEPS[2].instruction, "View or download my latest resume.");
});

test("Tour layout computes valid SVG curved arrows and stays inside desktop and mobile viewports", () => {
  // Desktop top-left target (My Journey)
  const desktopTop = computeTourLayout({
    targetRect: { left: 20, top: 48, right: 104, bottom: 136, width: 84, height: 88 },
    viewportWidth: 1280,
    viewportHeight: 720,
  });
  assert.ok(desktopTop.arrow.curvePath.startsWith("M "));
  assert.ok(desktopTop.arrow.headPath.startsWith("M "));
  assert.ok(desktopTop.blockStyle.left > 104);

  // Mobile Dock target (360px, 390px, 430px)
  for (const vw of [360, 390, 430]) {
    const mobileDock = computeTourLayout({
      targetRect: {
        left: vw * 0.45,
        top: 680,
        right: vw * 0.45 + 42,
        bottom: 722,
        width: 42,
        height: 42,
      },
      viewportWidth: vw,
      viewportHeight: 760,
    });
    assert.ok(mobileDock.blockStyle.left >= 16);
    assert.ok(mobileDock.blockStyle.left + mobileDock.blockStyle.width <= vw - 16);
    assert.ok(mobileDock.arrow.curvePath.includes(" Q "));
  }

  // Graceful fallback when target is temporarily unavailable
  const fallback = computeTourLayout({
    targetRect: null,
    viewportWidth: 390,
    viewportHeight: 844,
  });
  assert.equal(fallback.arrow, null);
  assert.ok(fallback.blockStyle.left >= 16);
});

test("Persistence helpers handle missing window/localStorage safely", () => {
  assert.equal(getTourStatus(), TOUR_STATUS.NOT_STARTED);
  assert.equal(saveTourStatus(TOUR_STATUS.COMPLETED), false);
});

test("P2 Terminal supports start tour and restart tour commands", () => {
  for (const cmd of ["start tour", "restart tour"]) {
    const res = executeTerminalInput({ rawInput: cmd, activeMenu: null, handlers: {} });
    assert.ok(
      res.lines.some((l) => l.includes("Starting guided tour")),
      `Expected guided tour launch for "${cmd}"`
    );
  }
});
