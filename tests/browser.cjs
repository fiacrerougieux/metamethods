const { JSDOM } = require("jsdom"),
  fs = require("fs"),
  assert = require("node:assert/strict");
const { window: w } = new JSDOM(fs.readFileSync("dist/index.html", "utf8"), {
  runScripts: "outside-only",
});
const d = w.document,
  $ = (s) => d.querySelector(s),
  click = (s) => $(s).click(),
  input = (s, t) => {
    $(s).value = t;
    $(s).oninput();
  };
w.scrollTo = () => {};
w.confirm = () => true;
const dia = $("dialog");
dia.showModal = () => (dia.open = true);
dia.close = () => (dia.open = false);
let copied;
w.navigator.clipboard = { writeText: (t) => (copied = t) };
w.eval($("script").textContent);
$("script").remove();
async function run() {
  assert.equal(
    d.querySelectorAll("[data-action]").length,
    require("../src/actions.json").length,
  );
  assert.equal(d.querySelectorAll(".track").length, 11);
  assert.deepEqual(Array.from(d.querySelectorAll("[data-operation]"), a => a.dataset.operation),
    require("../src/operations.json").map(o => o.id));
  click(".copy");
  await Promise.resolve();
  assert.match(copied, /Define better/);
  input("#filter", "best practices");
  click(".open");
  click("#take");
  await Promise.resolve();
  assert.match(copied, /without browsing/);
  click("#research");
  click("#take");
  await Promise.resolve();
  assert.match(copied, /Search for/);
  click("#close");
  input("#filter", "subtract");
  click("[data-operation=subtract] .copy");
  await Promise.resolve();
  const defaultPrompt = copied;
  click("[data-operation=subtract] .open");
  assert.equal($("#follow").value, defaultPrompt);
  $("#goal").value = "aesthetic";
  $("#goal").onchange();
  assert.match($("#follow").value, /aesthetic quality/);
  input("#follow", "  Revised 🌊  ");
  w.confirm = () => false;
  $("#check").value = "blind";
  $("#check").onchange();
  assert.equal($("#check").value, "baseline");
  click("#take");
  await Promise.resolve();
  assert.equal(copied, "  Revised 🌊  ");
  w.confirm = () => true;
  click("#close");
  click("[data-operation=subtract] .copy");
  await Promise.resolve();
  assert.equal(copied, defaultPrompt);
  click("#deep");
  assert.equal($("#example"), null);
  assert.equal($("#brief").value, "");
  input("#brief", "Should we run a workshop online or in person this month?");
  assert.match($("#preview").value, /Pre-Mortem/);
  click("#roll");
  assert.match($("#preview").value, /Analyst|Collagist|Strategist/);
  click("#choices");
  assert.match($("#preview").value, /Dialectic/);
  click("#notes");
  assert.match($("#preview").value, /Derrida/);
  click("#browse");
  input("#query", "Derrida");
  click("#results input");
  click("#apply");
  assert.match($("#preview").value, /Council/);
  click("#risk");
  click("#keys");
  input("#preview", "custom");
  input("#brief", "New");
  assert.equal($("#preview").value, "custom");
  assert($("#copy").disabled);
  click("#refresh");
  click("#copy");
  await Promise.resolve();
  assert.match(copied, /> New/);
  let blob;
  w.URL.createObjectURL = (b) => {
    blob = b;
    return "blob:test";
  };
  w.HTMLAnchorElement.prototype.click = function () {
    assert.equal(this.download, "metamethods.md");
  };
  click("#download");
  const reader = new w.FileReader();
  await new Promise((resolve, reject) => {
    reader.onload = resolve;
    reader.onerror = reject;
    reader.readAsText(blob);
  });
  assert.equal(reader.result, copied);
  $("#rev").open = true;
  await new Promise((resolve) =>
    $("#rev").addEventListener("toggle", resolve, { once: true }),
  );
  assert.match($("#preview").value, /Subtract/);
  w.navigator.clipboard = null;
  click("#copy");
  assert.equal($("#manual").value, $("#preview").value);
  console.log("DOM checks passed");
  w.close();
}
run();
