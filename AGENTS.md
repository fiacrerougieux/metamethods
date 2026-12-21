# Working on Metamethods

Read README.md and docs/product.md. Read the entire docs/Angles-v5-Quick-Actions.md before making architectural decisions. Keep that dated document intact as the baseline. Document departures in docs/product.md.

- Edit src, never the generated dist. Keep the browser build self-contained. Keep user material out of URLs, persistent storage, requests and logs.
- Keep prompt composition independent of the DOM. Only an explicit draw may choose a random method. Copy and download the exact edited text.
- Preserve string IDs including leading zeros. Never recycle an archived ID. Keep untested candidates outside suggestions and draws. Follow CONTRIBUTING.md for comparisons and attribution.
- Run `bun run check`. For UI changes also inspect narrow and wide layouts, keyboard focus, denied clipboard access, long inputs and an edited draft after a team change. Report which checks actually ran.
- For each substantive improvement, name a plausible regression and test it. Record adverse results as carefully as gains. Distinguish template correctness, observed assistant behaviour and human decisions.
