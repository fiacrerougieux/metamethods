# Metamethods

[Open Metamethods](https://fiacrerougieux.github.io/metamethods/) · [Product decisions and roadmap](docs/product.md)

*Methods for making things better. Including the methods themselves.*

Build a Markdown prompt for an AI assistant in your browser. No account, API key, analytics or backend. This is a working prototype. Whether these methods help people make better decisions is an open question.

## Try it

GitHub Pages publishes the standalone app after each successful deployment from `main`.

To build locally with [Bun](https://bun.sh/) installed, run `bun run build` and open `dist/index.html` in a browser. The resulting file works on its own. For a local server, `bun run dev` builds once and serves at http://127.0.0.1:4173 using Python 3.

- **Prompt library** — Scroll down through Quick actions, ten revision categories, Thinking methods, Wild cards and Combined prompts. Swipe sideways, use the row arrows or move between cards with the arrow keys. Search across all 146 cards. Open one to edit or use the copy icon for the default prompt.
- **Quick actions** — “Find what works” starts with a search plan. Request browsing explicitly in the preview.
- **Revision cards** — Choose from 120 operations. Open a card to set a quality and a check. The copy icon uses a general goal and a comparison with the original.
- **Prompt builder** — Pick a question for an instant prompt. Leave context empty to use your current chat or add your own brief. Open Customise to change the methods or draw a wild card. The library uses fixed examples for wild cards. Compare “What could derail this plan?” with “Are these really my only choices?” The first looks for a fragile dependency. The second asks whether the choice could be framed differently.
- **Session revision** — Under Customise, expand “Add a revision and a check”. Try Subtract with Structural quality and a negative case. Remove a step, then test a situation where the step might still be needed.

The app keeps drafts in memory. Reloading can lose your work. A session download includes the brief. Anything copied goes to the system clipboard and anything pasted in another app is shared with that app. Reading guides open external sites. The app never runs an AI model or checks its answer.

## Work on the project

Install the development dependencies with `bun install`. Run `bun run check` with Bun and Node.js 22+ available. This type-checks the source, tests the content and prompt generator, builds the page and exercises the built interface in jsdom.

| What to change | Where to start |
|---|---|
| Standalone follow-ups | [actions](src/actions.json) and [illustrations](src/art.ts) |
| Methods and starter questions | [angles](src/angles.json), [strategies](src/strategies.json), [draws](src/stimuli.json) |
| Revision choices | [operations](src/operations.json), [qualities](src/qualities.json), [verifiers](src/verifiers.json) |
| Composition and validation | [core](src/core.ts) and [tests](tests/content.test.ts) |
| Interface | [HTML](src/index.html), [CSS](src/style.css), [interactions](src/main.ts) |

See the [product decisions and roadmap](docs/product.md), [contributor guide](CONTRIBUTING.md) and [original Angles v5 handover](docs/Angles-v5-Quick-Actions.md). The handover preserves all 110 method IDs, including candidates. The app currently exposes nine selectable methods and three wild cards.

Code and content licensing remain an owner decision before public release.

For optional real-browser checks see the [handoff results](docs/product.md#handoff-follow-up--21-december-2026). The [Council rehearsal](docs/pilot.md) includes a facilitator guide and reviewer key.
