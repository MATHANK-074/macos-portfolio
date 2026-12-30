import test from "node:test";
import assert from "node:assert/strict";
import {
  calendarEvents,
  formatEventLongDate,
  getUpcomingEvents,
} from "../calendarEvents.js";
import { achievements } from "../achievements.js";
import { codingStats } from "../codingStats.js";
import { resolveIntent } from "../../features/terminal/intentResolver.js";

test("January 2027 calendar schedule has 10 unique chronological events", () => {
  assert.equal(calendarEvents.length, 10);

  const ids = new Set(calendarEvents.map((e) => e.id));
  assert.equal(ids.size, 10);

  const dates = calendarEvents.map((e) => e.date);
  const sorted = [...dates].sort();
  assert.deepEqual(dates, sorted);

  // Empty date check (e.g., 2027-01-02 has no events)
  assert.equal(
    calendarEvents.filter((e) => e.date === "2027-01-02").length,
    0
  );

  // All-day holiday checks
  const pongal = calendarEvents.find((e) => e.date === "2027-01-14");
  assert.equal(pongal.allDay, true);
  assert.equal(pongal.category, "holiday");

  const republicDay = calendarEvents.find((e) => e.date === "2027-01-26");
  assert.equal(republicDay.allDay, true);
  assert.equal(republicDay.category, "holiday");
});

test("Local date formatting avoids UTC day shifts and upcoming excludes past events", () => {
  assert.equal(formatEventLongDate("2027-01-11"), "Monday, January 11, 2027");

  const jan10 = new Date(2027, 0, 10, 12, 0, 0);
  const upcomingFromJan10 = getUpcomingEvents(calendarEvents, jan10, 3);
  assert.equal(upcomingFromJan10.length, 3);
  assert.equal(upcomingFromJan10[0].date, "2027-01-11");
  assert.equal(upcomingFromJan10[1].date, "2027-01-14");
  assert.equal(upcomingFromJan10[2].date, "2027-01-17");

  const feb1 = new Date(2027, 1, 1, 9, 0, 0);
  assert.deepEqual(getUpcomingEvents(calendarEvents, feb1, 3), []);
});

test("Achievements use centralized 300+ LeetCode data and contain no fabricated credentials", () => {
  const leetcode = achievements.find((a) => a.id === "leetcode-milestone");
  assert.ok(leetcode);
  assert.ok(leetcode.title.includes(codingStats.problemsSolved));

  const titles = achievements.map((a) => a.title.toLowerCase()).join(" | ");
  assert.equal(titles.includes("microsoft student ambassador"), false);
  assert.equal(titles.includes("mongodb associate"), false);
  assert.equal(titles.includes("github foundations"), false);
  assert.equal(titles.includes("nvidia"), false);
});

test("P2 terminal commands for calendar and achievements remain functional", () => {
  for (const input of ["calendar", "open calendar", "calender"]) {
    const res = resolveIntent(input);
    assert.equal(res.type, "HIGH_CONFIDENCE");
    assert.equal(res.command.id, "calendar");
  }
  for (const input of [
    "achievements",
    "show your achievements",
    "achivements",
  ]) {
    const res = resolveIntent(input);
    assert.equal(res.type, "HIGH_CONFIDENCE");
    assert.equal(res.command.id, "achievements");
  }
});
