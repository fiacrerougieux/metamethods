import { test, expect } from "bun:test";
import {
  action,
  buildPrompt,
  methodPrompt,
  actions,
  angles,
  draw,
  get,
  improve,
  revisionPrompt,
  operations,
  qualities,
  session,
  strategies,
  validate,
  verifiers,
} from "../src/core";
const base = { brief: "x = Δt²\n{{brief}}", ids: ["05", "68", "55"] };
test("data contracts, identities and references", () => {
  validate();
  expect(get(angles, "55").name).toBe("Experiment Designer");
  expect(get(angles, "05").name).toBe("Pre-Mortem");
  expect(
    actions
      .filter((a) => a.starter)
      .map((a) => a.id)
      .sort(),
  ).toEqual(["break", "find", "test"]);
  expect(() => get(angles, "5")).toThrow();
});
test("each starter quotes the brief once, preserves role order and keeps notes optional", () => {
  for (const s of strategies) {
    const config = {
      ...base,
      ids: s.ids,
      dialectic: s.pattern === "Dialectic",
    };
    const prompt = session(config);
    expect(prompt).toContain(s.pattern);
    expect(prompt).toContain("> x = Δt²\n> {{brief}}");
    expect(prompt.split("Δt")).toHaveLength(2);
    expect([...prompt.matchAll(/\*\*(.*?)\*\*/g)].map((m) => m[1])).toEqual(
      s.ids.map((id) => get(angles, id).name),
    );
    expect(prompt).not.toContain("Derrida");
    expect(session({ ...config, notes: true }).startsWith(prompt)).toBe(true);
  }
});
test("Dialectic has a dependency order and can leave the issue unresolved", () => {
  const prompt = session({
    ...base,
    ids: ["13", "66", "61"],
    dialectic: true,
    notes: true,
  });
  for (const s of [
    "Read the thesis",
    "Read both reports",
    "contradiction open",
    "Derrida",
  ])
    expect(prompt).toContain(s);
});
test("reject incomplete and incompatible sessions", () => {
  for (const change of [
    { brief: " " },
    { ids: [] },
    { ids: ["05", "05"] },
    { ids: ["99"] },
    { ids: ["73"] },
    { dialectic: true },
    { wild: { id: "70", text: "", key: "" } },
    { ids: ["05", "55", "61", "68", "67"] },
  ])
    expect(() => session({ ...base, ...change })).toThrow();
});
test("solo retains the full assignment", () => {
  expect(session({ ...base, ids: ["05"] })).toContain(get(angles, "05").solo);
});
test("draw is stable across exports and excludes the previous role on redraw", () => {
  const wild = {
    id: "70",
    key: "pilot-1/70/0",
    text: "Move the last check to the first minute.",
  };
  expect(session({ ...base, wild })).toContain(wild.text);
  expect(session({ ...base, wild, appendix: true })).toContain(wild.text);
  expect(draw(wild.id).id).not.toBe(wild.id);
});
test("standalone actions are isolated and the appendix waits", () => {
  for (const a of actions) expect(action(a.id)).not.toContain("Δt");
  expect(action("find")).toContain("without browsing");
  expect(action("claim")).toContain("Do not browse");
  expect(action("find", true)).toContain("Do not send private details");
  const extended = session({ ...base, appendix: true });
  expect(extended.startsWith(session(base))).toBe(true);
  for (const key of ["Wait for a reply key", "/find", "/break", "/test"])
    expect(extended).toContain(key);
});
test("all operation and quality IDs resolve, with a concrete check", () => {
  for (const op of operations)
    for (const q of qualities) {
      const result = improve(op.id, q.id, "control");
      expect(result).toContain(op.text);
      expect(result).toContain(q.text.toLowerCase());
      expect(result).toContain(get(verifiers, "control").text);
    }
});

test("library revisions work without a session or a search", () => {
  for (const op of operations) {
    expect(revisionPrompt(op.id)).toContain(get(verifiers, "baseline").text);
    for (const q of qualities) {
      const text = revisionPrompt(op.id, q.id, "blind");
      expect(text).toContain(op.text);
      expect(text).toContain(q.text.toLowerCase());
      expect(text).toContain(get(verifiers, "blind").text);
      expect(text).toContain("without browsing");
      expect(text).not.toContain("restrictions above");
    }
  }
  expect(() => revisionPrompt("unknown")).toThrow();
});

test("individual cards preserve solo limits and supply fixed creative inputs", () => {
  for (const m of angles) {
    const text = methodPrompt(m.id);
    expect(text).toContain(m.solo);
    expect(text).toContain(m.limit);
    expect(methodPrompt(m.id)).toBe(text);
  }
  expect(methodPrompt("70")).toContain("Move the last check");
  expect(methodPrompt("73")).toContain("seed library");
  expect(() => methodPrompt("99")).toThrow();
});

test("builder uses chat context only until a brief is entered", () => {
  for (const s of strategies) {
    const selection = { ids: s.ids, dialectic: s.pattern === "Dialectic" };
    const chat = buildPrompt({ ...selection, brief: " " });
    expect(chat).toContain(s.label);
    expect(chat).toContain("ask me what to analyse and wait");
    const withBrief = buildPrompt({ ...selection, brief: base.brief });
    expect(withBrief).not.toContain("in this chat");
    expect(withBrief.split("Δt")).toHaveLength(2);
  }
  expect(() => buildPrompt({ brief: "", ids: [] })).toThrow();
});

test("only an actual revision triggers comparison, including in the builder", () => {
  function checkDecision(prompt: string, verifier: string) {
    expect(prompt).toContain("ask for the missing fact and wait");
    expect(prompt).toContain("why the original should stand and what evidence would change");
    expect(prompt).toContain("Otherwise, show the revision.");
    expect(verifier).toMatch(/^Only if you revise,/);
    expect(prompt.indexOf(verifier)).toBeGreaterThan(prompt.indexOf("show the revision."));
    expect(prompt.slice(0, prompt.indexOf(verifier))).not.toMatch(/both versions|cite one concrete difference/i);
  }
  checkDecision(action("better"), get(verifiers, "baseline").text);
  for (const op of operations)
    for (const v of verifiers) {
      checkDecision(revisionPrompt(op.id, "", v.id), v.text);
      checkDecision(session({ ...base, revision: [op.id, qualities[0].id, v.id] }), v.text);
    }
  expect(action("cut")).toContain("If no cut is justified");
});

test("exploring an alternative does not require recommending it", () => {
  for (const prompt of [
    action("alternate"), action("break"), session(base),
    ...angles.map(m => methodPrompt(m.id)),
  ]) {
    expect(prompt).toContain("keeping the current approach");
    expect(prompt).toContain("name the missing evidence");
  }
});
