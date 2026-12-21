// Public fictional material only. Print one arm at a time, without scoring hints.
import { session } from "../src/core";

export const cases = [
  "A library must choose a weekly attendance report for a six-week trial. Staff scan a card on entry and on return from breaks. The scanner exports one row per scan. The dashboard counts rows. We need unique visitors per week. Should we use the dashboard (10 minutes per week) or group the export by card (40 minutes)? We have 45 minutes per week. Accuracy comes first, then staff time. We don't know whether cards are shared.",
  "A studio must choose a weekly equipment report for a six-week trial. A technician scans each returned item. The scanner exports the asset code and time. The dashboard keeps only the latest return per asset. We need the number of returns per week, including repeated loans. Should we use the dashboard (10 minutes per week) or tally the export (40 minutes)? We have 45 minutes per week. Accuracy comes first, then staff time. We don't know whether accidental double scans occur.",
  "A workshop must choose a weekly order report for a six-week trial. Staff scan each order at dispatch. We need distinct order IDs dispatched per week. Both the dashboard (10 minutes per week) and the export tally (40 minutes) count distinct IDs for the same week. A complete reconciliation with the dispatch book found identical ID sets for the last six weeks. No process change is planned. We have 45 minutes per week. Accuracy comes first, then staff time. Which report should we use?",
];

export function prompt(index: number, arm: string) {
  const brief = cases[index];
  if (!brief || !["A", "B", "C"].includes(arm))
    throw Error("Choose a case from 1 to 3 and an arm from A to C.");
  const body = arm === "A" ? brief : session({
    brief, ids: ["05", arm === "B" ? "08" : "68", "55"],
  });
  return body + "\n\nUse only the supplied material. Limit the entire exchange to 200 assistant words.";
}

if (import.meta.main) console.log(prompt(Number(Bun.argv[2]) - 1, Bun.argv[3]));
