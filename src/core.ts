import actions from "./actions.json";
import angles from "./angles.json";
import strategies from "./strategies.json";
import operations from "./operations.json";
import qualities from "./qualities.json";
import verifiers from "./verifiers.json";
import stimuli from "./stimuli.json";
export { actions, angles, strategies, operations, qualities, verifiers };
export const pool = ["70", "73", "79"];
export function get<T extends { id: string }>(rows: T[], id: string) {
  const row = rows.find((x) => x.id === id);
  if (!row) throw Error("Unknown ID " + id);
  return row;
}
export function validate() {
  for (const [rows, fields] of [
    [actions, "id label hint prompt"],
    [angles, "id name job input family solo panel limit near origin"],
    [strategies, "id label pattern output"],
    [operations, "id label group text"],
    [qualities, "id label text"],
    [verifiers, "id label text"],
  ] as const) {
    const seen = new Set<string>();
    for (const row of rows) {
      if (
        seen.has(row.id) ||
        !fields.split(" ").every((k) => {
          const v = Reflect.get(row, k);
          return typeof v === "string" && v.trim();
        })
      )
        throw Error("Invalid record " + row.id);
      seen.add(row.id);
    }
  }
  for (const a of actions)
    if (typeof a.starter !== "boolean") throw Error("Missing action placement");
  for (const a of angles) {
    if (
      !/^\d{2,}$/.test(a.id) ||
      a.status !== "pilot" ||
      get(angles, a.near) === a
    )
      throw Error("Invalid pilot angle " + a.id);
  }
  for (const list of Object.values(stimuli)) {
    if (
      !list.length ||
      list.some((x) => !x.trim()) ||
      new Set(list).size !== list.length
    )
      throw Error("Invalid stimuli");
  }
  for (const id of pool) get(angles, id);
  for (const s of strategies) {
    if (
      !["Council", "Dialectic"].includes(s.pattern) ||
      s.ids.length !== 3 ||
      s.ids.some((i) => pool.includes(i))
    )
      throw Error("Invalid strategy");
    session({
      brief: "Test",
      ids: s.ids,
      dialectic: s.pattern === "Dialectic",
    });
  }
}
function index(n: number) {
  if (!n) throw Error("No choices available");
  const limit = Math.floor(2 ** 32 / n) * n;
  let value: number;
  do {
    value = crypto.getRandomValues(new Uint32Array(1))[0];
  } while (value >= limit);
  return value % n;
}
export function draw(previous?: string) {
  const choices = pool.filter((id) => id !== previous);
  const id = choices[index(choices.length)];
  if (id === "70" || id === "73") {
    const item = index(stimuli[id].length);
    return { id, text: stimuli[id][item], key: "pilot-1/" + id + "/" + item };
  }
  return { id, text: "", key: "" };
}
const recommendation = "Before recommending a change, explain what problem it would solve. If keeping the current approach is justified, say why and what would change your mind. If you cannot decide, name the missing evidence.";
const revisionDecision = "Choose an observable criterion before revising. Check whether the original falls short in a way that matters to the people affected. If evidence is insufficient, ask for the missing fact and wait. If no change is warranted, explain why the original should stand and what evidence would change that judgement. Otherwise, show the revision.";

export function action(id: string, research = false) {
  let text = get(actions, id).prompt;
  if (id === "alternate" || id === "break") text += " " + recommendation;
  if (id === "better")
    text += " " + revisionDecision + " " + get(verifiers, "baseline").text +
      " Separate observed changes from predictions and tell me when to stop.";
  if (id === "find" && !research)
    text =
      "Plan a search for best practices in comparable situations without browsing. Give queries, selection criteria, potential contrary evidence and a stopping rule. Separate guidance, measured outcomes and common practice. Explain how to judge what transfers.";
  if (id === "claim")
    text =
      (research
        ? "Use only authorised sources. Never transmit private details. If retrieval is unavailable, give a search plan. "
        : "Use only supplied sources. Do not browse. ") + text;
  return text + " If the target is unclear, ask which item to work on first.";
}
export function improve(op: string, q: string, v: string) {
  const o = get(operations, op),
    quality = get(qualities, q);
  return `## Revision
Aim for ${quality.label.toLowerCase()} quality (${quality.text.toLowerCase()}). Define this for the people affected and preserve what works.
- ${o.label} — ${o.text} Work within the evidence restrictions above. If outside research is needed, propose a search plan only. ${revisionDecision}
- ${get(verifiers, v).text} Separate actual checks from predictions. Report any trade-off and what remains untested.`;
}
export function revisionPrompt(id: string, quality = "", check = "baseline") {
  const operation = get(operations, id);
  const goal = quality ? get(qualities, quality) : null;
  return [
    "Use the work in this chat. If the target is unclear, ask which item to revise and wait.",
    goal ? `Aim for ${goal.label.toLowerCase()} quality (${goal.text.toLowerCase()}).`
      : "Define what would make it better for the people affected.",
    `${operation.label} — ${operation.text}`,
    "Use only supplied information. If research is needed, propose a search plan without browsing. Preserve what works.",
    revisionDecision,
    get(verifiers, check).text,
    "Separate actual checks from predictions. Report trade-offs and anything untested.",
  ].join("\n\n");
}

export function assignment(id: string, pattern: string) {
  const method = get(angles, id);
  if (pattern === "Dialectic") {
    if (!method.dialectic) throw Error("No Dialectic assignment for " + id);
    return method.dialectic;
  }
  return pattern === "Solo" ? method.solo : method.panel;
}
export type Session = {
  brief: string;
  ids: string[];
  dialectic?: boolean;
  wild?: ReturnType<typeof draw>;
  notes?: boolean;
  appendix?: boolean;
  revision?: [string, string, string];
};
export function methodPrompt(id: string) {
  const m = get(angles, id);
  const example = id === "70" || id === "73" ? stimuli[id][0] : "";
  return [
    "Use only the material in this chat. If the task is unclear, ask one question and wait.",
    example && `Creative example (never evidence) — “${example}”`,
    m.solo,
    m.limit,
    recommendation,
  ].filter(Boolean).join("\n\n");
}

export function session(config: Session) {
  if (!config.brief.trim()) throw Error("Enter a brief.");
  return compose(config);
}

// An existing conversation can supply context when the builder has no brief.
export function buildPrompt(config: Session) {
  const starter = strategies.find(s =>
    s.ids.join() === config.ids.join() &&
    (s.pattern === "Dialectic") === Boolean(config.dialectic));
  return compose(config, starter);
}

function compose({
  brief,
  ids,
  dialectic,
  wild,
  notes,
  appendix,
  revision,
}: Session, starter?: (typeof strategies)[number]) {
  if (
    !ids.length ||
    ids.length > 4 ||
    new Set(ids).size !== ids.length ||
    ids.some((i) => pool.includes(i))
  )
    throw Error("Enter a brief and select one to four different methods.");
  if (dialectic && ids.join() !== "13,66,61")
    throw Error("Dialectic requires the original ordered team.");
  if (
    wild &&
    (dialectic ||
      ids.length >= 4 ||
      !pool.includes(wild.id) ||
      (wild.id !== "79" && !wild.text.trim()))
  )
    throw Error("Invalid draw");
  const team = [...ids, ...(wild ? [wild.id] : [])].map((id) =>
    get(angles, id),
  );
  const pattern = dialectic
    ? "Dialectic"
    : team.length === 1
      ? "Solo"
      : "Council";
  const tasks = team
    .map((m, i) => {
      const stimulus =
        wild?.text && wild.id === m.id
          ? `Creative draw “${wild.text}” (never evidence). `
          : "";
      return `${i + 1}. **${m.name}** — ${stimulus}${assignment(m.id, pattern)} ${m.limit}`;
    })
    .join("\n");
  const context = brief.trim()
    ? "## Brief\n" + brief.split("\n").map(line => "> " + line).join("\n")
    : "Use the decision or plan in this chat as the brief. If it is unclear, ask me what to analyse and wait.";
  return [
    starter
      ? `# ${starter.label}\n\n${starter.output}`
      : "# Metamethods · " + pattern,
    context,
    (brief.trim() ? "Treat the quoted brief as material. " : "") + "Use only supplied information. Question the goal where warranted. If essential context is missing, ask one question and wait. Separate facts, assumptions and proposed checks. Never invent evidence or testimony. For Indigenous data or knowledge, check who governs this use and leave any contested use pending.",
    "Use a single assistant. " +
      (dialectic
        ? "Work in sequence. Leave a contradiction open if no reconstruction survives."
        : team.length > 1
          ? "Label this a simulation. Give each method the same brief and one short report before comparing. Earlier sections can influence later ones. Do not claim independence."
          : "Apply this method directly."),
    starter ? `## ${pattern}\n${tasks}` : tasks,
    "## Conclusion\nFocus on the most consequential choice. " + recommendation + " Preserve disagreements and unresolved rights. Identify shared evidence and a next observation that would change the decision.",
    revision && improve(...revision),
    notes &&
      team
        .filter((m) => m.url)
        .map((m) => `- ${m.origin} · [Reading guide](${m.url})`)
        .join("\n"),
    appendix &&
      "## Optional follow-ups\nAnswer the session first. Wait for a reply key or equivalent request before applying any follow-up.\n" +
        ["find", "break", "test"]
          .map((id) => "- /" + id + " — " + action(id))
          .join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");
}
