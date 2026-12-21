import { validate } from "./src/core";
validate();
const result = await Bun.build({ entrypoints: ["src/main.ts"], minify: true });
if (!result.success) throw result.logs;
const js = await result.outputs[0].text();
const css = await Bun.file("src/style.css").text();
const html = (await Bun.file("src/index.html").text())
  .replace("<!--styles-->", () => `<style>${css}</style>`)
  .replace("<!--app-->", () => `<script type="module">${js}</script>`);
await Bun.write("dist/index.html", html);
