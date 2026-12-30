import test from "node:test";
import assert from "node:assert/strict";
import { developerProfile } from "../developerProfile.js";
import { projects } from "../projects.js";
import {
  buildCandidateSummary,
  recruiterProfile,
} from "../recruiterProfile.js";
import { resolveIntent } from "../../features/terminal/intentResolver.js";
import { executeTerminalInput } from "../../features/terminal/commandExecutor.js";

test("Centralized CGPA is 7.57/10 and featured projects resolve to 3 items", () => {
  assert.equal(developerProfile.education.cgpa, "7.57/10");
  assert.equal(recruiterProfile.featuredProjectIds.length, 3);
  for (const id of recruiterProfile.featuredProjectIds) {
    assert.ok(projects.some((p) => p.id === id), `Missing project ${id}`);
  }
});

test("buildCandidateSummary uses verified centralized data with no placeholders", () => {
  const summary = buildCandidateSummary();
  assert.match(summary, /MATHANKUMAR K/);
  assert.match(summary, /CGPA: 7\.57\/10/);
  assert.match(summary, /LeetCode: 300\+/);
  assert.match(summary, /https:\/\/www\.mathan\.tech\//);
  assert.match(summary, /https:\/\/github\.com\/MATHANK-074/);
  assert.equal(summary.includes("[Verified"), false);
});

test("P2 terminal commands and typos resolve Recruiter Hub and CGPA", () => {
  const recruiterInputs = [
    "recruiter",
    "recruiter hub",
    "open recruiter hub",
    "hire me",
    "candidate profile",
    "recruter hub",
    "recruiter hbu",
    "canditate profile",
  ];
  for (const input of recruiterInputs) {
    const res = resolveIntent(input);
    assert.equal(res.type, "HIGH_CONFIDENCE", `Expected HIGH_CONFIDENCE for "${input}"`);
    assert.equal(res.command.id, "recruiter-hub", `Expected recruiter-hub for "${input}"`);
  }

  const cgpaExec = executeTerminalInput({ rawInput: "What is your CGPA?" });
  assert.equal(cgpaExec.lines[0], "7.57/10");
});
