import {
  assignment,
  revisionPrompt,
  action,
  actions,
  angles,
  draw,
  get,
  operations,
  qualities,
  buildPrompt,
  methodPrompt,
  strategies,
  pool,
  verifiers,
  type Session,
} from "./core";
import { illustrate, icon, motif, copyIcon } from "./art";
const el = (id: string) => document.getElementById(id)!;
const field = (id: string) => el(id) as HTMLInputElement;
const dialog = document.querySelector("dialog")!;
const inside = el("inside");
const on = (id: string, fn: () => void) => (el(id).onclick = fn);
function modal(title: string, html: string) {
  el("title").textContent = title;
  inside.innerHTML = html;
  dialog.querySelector("[role=status]")!.textContent = "";
  if (!dialog.open) dialog.showModal();
}
on("close", () => dialog.close());
on("help", () =>
  modal(
    "How it works",
    `<p>Metamethods builds Markdown instructions for any AI assistant.</p><h3>Prompt library</h3><p>Swipe across a row or use the arrows to browse. Open a card to edit its prompt or use the copy icon to paste it into your current chat. Revision cards start with a general goal and a comparison with the original. Open one to choose a quality and a check. For “Find what works”, the default is a search plan. You can request a search in the preview. Thinking methods work individually. Wild cards use fixed examples in the library.</p><h3>Prompt builder</h3><p>Pick a question to combine methods. Add context or use the current conversation. Open Customise to change methods, draw a wild card or add a revision.</p><p>Check the prompt before sharing. Nothing runs here. The assistant receives what you paste. A download includes your brief. These methods are experimental.</p>`,
  ),
);
let timer: number;
async function copy(text: string, same = true) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    modal(
      "Copy manually",
      '<p>Clipboard unavailable. Copy the selected text.</p><textarea aria-label="Prompt to copy" rows="10" id="manual" readonly></textarea>',
    );
    field("manual").value = text;
    field("manual").select();
    return;
  }
  const out = dialog.open
    ? dialog.querySelector<HTMLElement>("[role=status]")!
    : el("toast");
  out.textContent = same
    ? "Copied. Paste into the same chat."
    : "Copied. Paste into your AI assistant.";
  clearTimeout(timer);
  if (dialog.open) el("toast").textContent = "";
  timer = window.setTimeout(() => (out.textContent = ""), 3000);
}
function previewAction(id: string) {
  const a = get(actions, id),
    evidence = ["find", "claim"].includes(id);
  modal(
    a.label,
    `<p>Follow-up for the current chat</p>${evidence ? '<label class="option"><input type="checkbox" id="research">Request an authorised search</label>' : ""}<textarea id="follow" rows="9" aria-label="Editable action"></textarea><button class="solid" id="take">Copy prompt</button>`,
  );
  const edit = field("follow");
  edit.value = action(id);
  edit.oninput = () => (field("take").disabled = !edit.value.trim());
  if (evidence)
    field("research").onchange = () => {
      const search = field("research");
      if (
        edit.value !== action(id, !search.checked) &&
        !confirm("Replace your edits with the new search instructions?")
      ) {
        search.checked = !search.checked;
        return;
      }
      edit.value = action(id, search.checked);
      field("take").disabled = false;
    };
  on("take", () => copy(edit.value));
}
function matches(text: string, q: string) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9]+/g, " ");
  return norm(q)
    .trim()
    .split(" ")
    .every((w) => norm(text).includes(w));
}
function previewRevision(id: string) {
  const operation = get(operations, id);
  modal(operation.label, `
    <p>${operation.text}</p>
    <div class="options">
      <label>Quality<select id="goal"><option value="">General</option></select></label>
      <label>Check<select id="check"></select></label>
    </div>
    <textarea id="follow" rows="10" aria-label="Editable revision"></textarea>
    <button class="solid" id="take">Copy prompt</button>`);
  const goal = el("goal") as HTMLSelectElement;
  const check = el("check") as HTMLSelectElement;
  for (const q of qualities) goal.add(new Option(q.label, q.id));
  for (const v of verifiers) check.add(new Option(v.label, v.id));
  const edit = field("follow");
  let previous = [goal.value, check.value];
  edit.value = revisionPrompt(id);
  edit.oninput = () => (field("take").disabled = !edit.value.trim());
  goal.onchange = check.onchange = () => {
    if (edit.value !== revisionPrompt(id, previous[0], previous[1]) &&
        !confirm("Replace your edits with the updated prompt?")) {
      [goal.value, check.value] = previous;
      return;
    }
    previous = [goal.value, check.value];
    edit.value = revisionPrompt(id, goal.value, check.value);
    field("take").disabled = false;
  };
  on("take", () => copy(edit.value));
}

function previewTemplate(label: string, prompt: string) {
  modal(label, `<p>For your current chat</p>
    <textarea id="follow" rows="11" aria-label="Editable prompt"></textarea>
    <button class="solid" id="take">Copy prompt</button>`);
  const edit = field("follow");
  edit.value = prompt;
  edit.oninput = () => (field("take").disabled = !edit.value.trim());
  on("take", () => copy(edit.value));
}

const methods = angles.map(m => ({
  id: m.id, label: m.name, text: m.job, template: methodPrompt(m.id),
  keywords: [m.id, m.family, m.input, m.origin].join(" "), kind: "method",
}));
const combinations = strategies.map(s => ({
  id: s.id, label: s.label, text: s.output,
  template: buildPrompt({ brief: "", ids: s.ids, dialectic: s.pattern === "Dialectic" }),
  keywords: s.pattern, kind: "strategy",
}));
const shelves = [
  { title: "Quick actions", items: actions },
  ...Array.from(new Set(operations.map(o => o.group)), title => ({
    title, items: operations.filter(o => o.group === title),
  })),
  { title: "Thinking methods", items: methods.filter(m => !pool.includes(m.id)) },
  { title: "Wild cards", items: methods.filter(m => pool.includes(m.id)) },
  { title: "Combined prompts", items: combinations },
];

el("total").textContent = String(shelves.reduce((n, shelf) => n + shelf.items.length, 0));

function refreshButtons(track: HTMLElement) {
  const buttons = track.parentElement!.querySelectorAll<HTMLButtonElement>(".step");
  const end = track.scrollWidth - track.clientWidth;
  buttons[0].hidden = buttons[1].hidden = end <= 1;
  buttons[0].setAttribute("aria-disabled", String(track.scrollLeft <= 1));
  buttons[1].setAttribute("aria-disabled", String(track.scrollLeft >= end - 1));
}

function setupRow(section: HTMLElement) {
  const track = section.querySelector<HTMLElement>(".track")!;
  const buttons = section.querySelectorAll<HTMLButtonElement>(".step");
  const prev = buttons[0], next = buttons[1];
  const updateEnds = () => refreshButtons(track);
  // Keep focus on the controls when they reach either end.
  for (const button of [prev, next]) button.onclick = () => {
    if (track.childElementCount < 2 || button.getAttribute("aria-disabled") === "true") return;
    const cards = track.querySelectorAll("article");
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    track.scrollBy({ left: button === next ? step : -step });
  };
  track.onscroll = updateEnds;
  sizes?.observe(track);
  track.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target as HTMLElement;
    const card = target.closest("article");
    if (!card) return;
    let adjacent = event.key === "ArrowRight" ? card.nextElementSibling
      : event.key === "ArrowLeft" ? card.previousElementSibling : null;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const row = event.key === "ArrowDown" ? section.nextElementSibling : section.previousElementSibling;
      if (!row) return;
      const x = card.getBoundingClientRect().left;
      adjacent = Array.from(row.querySelectorAll("article")).reduce((best, item) =>
        Math.abs(item.getBoundingClientRect().left - x) <
        Math.abs(best.getBoundingClientRect().left - x) ? item : best);
    }
    if (!adjacent) return;
    event.preventDefault();
    adjacent.querySelector<HTMLButtonElement>(target.matches(".copy") ? ".copy" : ".open")!.focus();
  };
  track.addEventListener("focusin", (event) => {
    (event.target as HTMLElement).closest("article")?.scrollIntoView({
      block: "nearest", inline: "nearest", behavior: "instant",
    });
  });
  updateEnds();
}

const sizes = typeof ResizeObserver === "undefined" ? null :
  new ResizeObserver(entries => {
    for (const { target } of entries) refreshButtons(target as HTMLElement);
  });

function cards() {
  const grid = el("grid");
  sizes?.disconnect();
  grid.replaceChildren();
  const query = field("filter").value;
  for (const [index, { title, items }] of shelves.entries()) {
    const section = document.createElement("section");
    section.setAttribute("aria-labelledby", `category-${index}`);
    section.innerHTML = `<div class="row"><h2 id="category-${index}">${title}</h2>
      <div class="steps">
        <button class="step" aria-label="Previous card in ${title}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button class="step" aria-label="Next card in ${title}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      </div></div><div class="track"></div>`;
    const track = section.querySelector<HTMLElement>(".track")!;
    for (const [position, a] of items.entries()) {
      const { id, label } = a;
      const quick = "hint" in a;
      const hint = quick ? a.hint : a.text;
      const extra = quick ? a.prompt + (id === "find" ? " prompting promoting" : "")
        : "template" in a ? a.keywords + " " + a.template : "";
      if (!matches([title, label, hint, extra].join(" "), query)) continue;
      const art = quick ? icon(id) : motif(index, position);
      const item = document.createElement("article");
      item.dataset[quick ? "action" : "template" in a ? a.kind : "operation"] = id;
      item.innerHTML = `<button class="open">${art}<strong>${a.label}</strong><span>${hint}</span></button><button class="copy" aria-label="Copy ${a.label}" title="Copy prompt">${copyIcon}</button>`;
      item.querySelector<HTMLButtonElement>(".open")!.onclick = () =>
        quick ? previewAction(id) : "template" in a ? previewTemplate(label, a.template) : previewRevision(id);
      item.querySelector<HTMLButtonElement>(".copy")!.onclick = () => copy(quick ? action(id) : "template" in a ? a.template : revisionPrompt(id));
      track.append(item);
    }
    if (!track.children.length) continue;
    section.querySelector("h2")!.insertAdjacentHTML("beforeend", ` <small>${track.childElementCount}</small>`);
    grid.append(section);
    setupRow(section);
  }
  if (!grid.children.length)
    grid.textContent = "No matching prompts. Try “evidence” or “plan”.";
}
field("filter").oninput = () => {
  cards();
  window.scrollTo(0, 0);
};
for (const id of ["quick", "deep"])
  on(id, () => {
    const deep = id === "deep";
    el("builder").hidden = !deep;
    el("hero").hidden = deep;
    el("home").hidden = deep;
    document.querySelector<HTMLElement>(".search")!.hidden = deep;
    el("quick").setAttribute("aria-pressed", String(!deep));
    el("deep").setAttribute("aria-pressed", String(deep));
    window.scrollTo(0, 0);
  });
const brief = field("brief"),
  preview = field("preview");
let ids = [...strategies[0].ids],
  dialectic = false,
  wild: Session["wild"];
let generated = "",
  edited = false,
  editBase = "";
on("jump", () => {
  el(el("warning").hidden ? "preview" : "refresh").focus({ preventScroll: true });
  document.querySelector(".preview")!.scrollIntoView({ block: "start" });
});
function stats() {
  el("jump").textContent = el("warning").hidden ? "View prompt ↓" : "Review edits ↓";
  el("count").textContent =
    (preview.value.match(/\S+/g)?.length ?? 0) + " words";
  for (const id of ["copy", "download"])
    field(id).disabled =
      !preview.value.trim() || !el("warning").hidden;
}
function update() {
  const sources = ids.some((id) => get(angles, id).url);
  el("line").hidden = !sources;
  generated = buildPrompt({
    brief: brief.value,
    ids,
    dialectic,
    wild,
    notes: sources && field("notes").checked,
    appendix: field("keys").checked,
    revision: (el("rev") as HTMLDetailsElement).open
      ? [
          field("operation").value,
          field("quality").value,
          field("verifier").value,
        ]
      : undefined,
  });
  if (!edited && preview.value !== generated) {
    preview.value = generated;
    preview.scrollTop = 0;
  }

  el("warning").hidden = !edited || generated === editBase;
  stats();
}
preview.oninput = () => {
  if (!edited) editBase = generated;
  edited = preview.value !== generated;
  if (!edited) el("warning").hidden = true;
  stats();
};
on("keep", () => {
  editBase = generated;
  update();
});
on("refresh", () => {
  if (confirm("Replace your edited draft with the updated prompt?")) {
    edited = false;
    update();
  }
});
brief.oninput = update;
function render() {
  strategies.forEach((s) =>
    el(s.id).setAttribute(
      "aria-pressed",
      String(
        s.ids.join() === ids.join() &&
          dialectic === (s.pattern === "Dialectic"),
      ),
    ),
  );
  el("pattern").textContent = dialectic
    ? "Dialectic"
    : ids.length === 1 && !wild
      ? "Solo"
      : "Council";
  el("team").replaceChildren();
  for (const id of [...ids, ...(wild ? [wild.id] : [])]) {
    const m = get(angles, id);
    const row = document.createElement("div");
    row.className = "method";
    row.innerHTML = `<button class="inspect"><b>${m.job}</b><small>${m.name}${id === wild?.id ? " · Wild card " + wild.text : ""}</small></button>${!dialectic && (ids.length > 1 || wild?.id === id) ? '<button aria-label="Remove ' + m.name + '">×</button>' : ""}`;
    row.querySelector("button")!.onclick = () =>
      modal(
        m.name,
        `<p>${id} · ${m.family} · Pilot</p><b>Input</b><p>${m.input.replaceAll("*", "")}</p><b>${m.job}</b><p>${assignment(id, el("pattern").textContent!)}</p><b>Limit</b><p>${m.limit}</p><p>Compare with ${get(angles, m.near).name} for a different task — ${get(angles, m.near).job.toLowerCase()}.</p><small>${m.origin} ${m.url ? '<a target="_blank" rel="noreferrer" href="' + m.url + '">Reading guide ↗</a>' : ""}</small>`,
      );
    if (row.children.length === 2)
      (row.lastChild as HTMLButtonElement).onclick = () => {
        if (wild?.id === id) wild = undefined;
        else ids = ids.filter((i) => i !== id);
        render();
      };
    el("team").append(row);
  }
  el("draw").innerHTML = dialectic
    ? "<p>This sequence uses three fixed methods. Browse to start a custom Council.</p>"
    : ids.length === 4
      ? "<p>Remove a method to add a wild card.</p>"
      : '<button class="link" id="roll">' +
        (wild ? "Redraw wild card" : "＋ Draw a wild card") +
        "</button>";
  if (el("roll"))
    on("roll", () => {
      try {
        wild = draw(wild?.id);
      } catch {
        el("draw").textContent =
          "Random draw unavailable. Choose a method from Browse.";
        return;
      }
      render();
    });
  update();
}
for (const s of strategies) {
  const b = document.createElement("button");
  b.id = s.id;
  b.textContent = s.label;
  b.onclick = () => {
    if (
      wild &&
      s.pattern === "Dialectic" &&
      !confirm("Remove the wild card to start Dialectic?")
    )
      return;
    ids = [...s.ids];
    dialectic = s.pattern === "Dialectic";
    if (dialectic) wild = undefined;
    render();
  };
  el("starters").append(b);
}
on("browse", () => {
  modal(
    "Choose methods",
    `<p>Pick up to ${wild ? 3 : 4} methods${wild ? " alongside your wild card" : ""}. A single method works solo. A group forms a Council.</p><input type="search" id="query" aria-label="Search methods" placeholder="Search task, concept or thinker"><div id="results"></div><button class="solid" id="apply">Apply</button>`,
  );
  let selected = [...ids];
  function list() {
    const results = el("results");
    results.replaceChildren();
    for (const m of angles) {
      if (!matches(Object.values(m).join(" "), field("query").value)) continue;
      const label = document.createElement("label");
      label.className = "option";
      label.innerHTML = `<input type="checkbox"><span>${m.name}<small>${m.job}</small></span>`;
      const check = label.querySelector("input")!;
      const special = pool.includes(m.id);
      check.checked = selected.includes(m.id);
      check.disabled =
        special || (!check.checked && selected.length >= (wild ? 3 : 4));
      if (special)
        label.querySelector("small")!.textContent += " · Wild card only";
      check.onchange = () => {
        selected = check.checked
          ? [...selected, m.id]
          : selected.filter((id) => id !== m.id);
        list();
        results
          .querySelectorAll("input")
          [
            Array.from(results.querySelectorAll("label")).findIndex(
              (l) => l.textContent === label.textContent,
            )
          ]?.focus();
      };
      results.append(label);
    }
    if (!results.children.length) results.textContent = "No matching methods.";
    field("apply").disabled = !selected.length;
    el("apply").textContent = "Apply selection (" + selected.length + ")";
  }
  field("query").oninput = list;
  list();
  on("apply", () => {
    ids = selected;
    dialectic = false;
    dialog.close();
    render();
  });
});
for (const [key, items] of [
  ["operation", operations],
  ["quality", qualities],
  ["verifier", verifiers],
] as const) {
  const select = el(key);
  let group: HTMLOptGroupElement | undefined;
  for (const item of items) {
    if (
      "group" in item &&
      typeof item.group === "string" &&
      item.group !== group?.label
    ) {
      group = document.createElement("optgroup");
      group.label = item.group;
      select.append(group);
    }
    (group ?? select).append(new Option(item.label, item.id));
  }
  select.onchange = update;
}
field("operation").value = "subtract";
field("quality").value = "structural";
el("rev").ontoggle = update;
field("notes").onchange = field("keys").onchange = update;
on("copy", () => copy(preview.value, false));
on("download", () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([preview.value], { type: "text/markdown;charset=utf-8" }),
  );
  link.download = "metamethods.md";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
illustrate();
cards();
render();
