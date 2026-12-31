"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadStorage(initial) {
  const values = new Map();
  if (initial !== undefined) values.set("gnGolfLab02", JSON.stringify(initial));
  const window = {
    localStorage: {
      getItem(key) { return values.has(key) ? values.get(key) : null; },
      setItem(key, value) { values.set(key, String(value)); }
    },
    console
  };
  vm.runInNewContext(fs.readFileSync("gn-storage.js", "utf8"), { window, console });
  return { storage: window.GNStorage, values };
}

test("defaults contain all required local-first collections", () => {
  const { storage } = loadStorage();
  const value = storage.defaults();
  for (const key of ["history", "metrics", "workoutHistory", "exerciseLogs", "routines", "assessments", "golfImports"]) {
    assert.ok(Array.isArray(value[key]), key + " should be an array");
  }
  assert.equal(value.goal, "speed");
  assert.equal(value.activeSession, null);
});

test("normalize repairs malformed collection and profile containers", () => {
  const { storage } = loadStorage();
  const value = storage.normalize({
    history: "broken", metrics: null, workoutHistory: {}, exerciseLogs: "broken",
    routines: null, assessments: 5, golfImports: {}, profile: [], activeSession: []
  });
  for (const key of ["history", "metrics", "workoutHistory", "exerciseLogs", "routines", "assessments", "golfImports"]) {
    assert.ok(Array.isArray(value[key]), key + " should be repaired");
  }
  assert.deepEqual(JSON.parse(JSON.stringify(value.profile)), {});
  assert.equal(value.activeSession, null);
});

test("save and load preserve a valid active session draft", () => {
  const { storage } = loadStorage();
  const state = storage.defaults();
  state.activeSession = {
    routineId: "routine-test",
    startedAt: "2026-12-31T10:00:00.000Z",
    runningSince: "2026-12-31T10:00:00.000Z",
    elapsedSeconds: 30,
    draft: { goblet: [{ weight: "12", reps: "8", done: false }] }
  };
  assert.equal(storage.save(state), true);
  const loaded = storage.load();
  assert.equal(loaded.activeSession.routineId, "routine-test");
  assert.equal(loaded.activeSession.draft.goblet[0].weight, "12");
  assert.equal(loaded.activeSession.draft.goblet[0].done, false);
});

test("backup parser accepts valid backup and rejects malformed JSON", () => {
  const { storage } = loadStorage();
  const backup = storage.defaults();
  assert.equal(storage.parseBackup(JSON.stringify(backup)).schemaVersion, storage.schemaVersion);
  assert.throws(() => storage.parseBackup("{not-json"), /geldige JSON-back-up/);
});

test("backup parser rejects malformed collection types", () => {
  const { storage } = loadStorage();
  const backup = storage.defaults();
  backup.exerciseLogs = {};
  assert.throws(() => storage.parseBackup(JSON.stringify(backup)), /Ongeldige gegevens/);
});
test("normalize repairs malformed active workout drafts", () => {
  const { storage } = loadStorage();
  const value = storage.normalize({
    activeSession: {
      draft: { goblet: [{ weight: "10", reps: "8" }, null], row: "broken" },
      elapsedSeconds: "not-a-number",
      startedAt: 123,
      runningSince: 456
    }
  });
  assert.equal(value.activeSession.elapsedSeconds, 0);
  assert.equal(value.activeSession.startedAt, "");
  assert.equal(value.activeSession.runningSince, null);
  assert.equal(value.activeSession.draft.goblet.length, 1);
  assert.equal(value.activeSession.draft.row, undefined);
});
test("goal exercise pool respects equipment, level and restrictions", () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync("gn-program-selection.js", "utf8"), { window });
  const exercises = {
    weights: { equipment: ["full", "home"], level: "beginner" },
    bands: { equipment: ["full", "bands"], level: "beginner" },
    jump: { equipment: ["full", "home"], level: "advanced", highImpact: true, explosive: true },
    mat: { equipment: ["full", "home", "bands"], level: "beginner" }
  };
  const slots = [
    { options: ["weights", "bands", "jump"] },
    { options: ["mat", "bands"] }
  ];
  const pool = window.GNProgramSelection.buildPool(slots, exercises, "bands", "beginner", true, []);
  assert.deepEqual(Array.from(pool), ["mat", "bands"]);
  const swapped = window.GNProgramSelection.buildPool(slots, exercises, "bands", "beginner", true, ["weights", "mat"]);
  assert.deepEqual(Array.from(swapped), ["mat", "bands"]);
});
