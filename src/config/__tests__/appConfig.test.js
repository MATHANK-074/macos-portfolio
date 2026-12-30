import test from "node:test";
import assert from "node:assert/strict";
import { APP_CONFIG } from "../appConfig.js";
import { executeTerminalInput } from "../../features/terminal/commandExecutor.js";

test("APP_CONFIG exposes consistent MATHAN OS V3.0 branding", () => {
  assert.equal(APP_CONFIG.name, "MATHAN OS");
  assert.equal(APP_CONFIG.version, "3.0");
  assert.equal(APP_CONFIG.displayVersion, "V3.0");
  assert.equal(APP_CONFIG.fullName, "MATHAN OS V3.0");
  assert.equal(APP_CONFIG.terminalName, "MATHAN_OS_V3.0");
});

test("Terminal version and system info commands report MATHAN OS V3.0", () => {
  for (const cmd of ["version", "system info"]) {
    const res = executeTerminalInput({ rawInput: cmd, activeMenu: null, handlers: {} });
    assert.ok(
      res.lines.some((l) => l.includes("MATHAN OS V3.0") && l.includes("MATHAN_OS_V3.0")),
      `Expected V3.0 output for "${cmd}"`
    );
  }
});
