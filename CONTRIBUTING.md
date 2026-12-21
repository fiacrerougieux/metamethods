# Contributing

A useful contribution can be a failed example, a clearer instruction, an attribution correction or a smaller implementation.

## Propose a method

1. Name the decision, question or creative choice it could change. Supply the required material, one operation, the expected output and a reason to stop.
2. Choose the nearest existing method. Try both on the same two briefs in different domains and one case where the proposal should lose. Use fictional or permitted material. Keep the evaluator key separate.
3. Hide names and shuffle the outputs. Ask two readers independently which passage changed what they would do. If only vocabulary changed, improve an example or the existing method. Keep unresolved proposals in a separate document outside the pilot JSON.
4. Document the idea, source passage, interpretation and limits. Distinguish an established practice from this prompt's adaptation, analogy or original exercise. Use “Attribution pending” for uncertain origins. Credit collaborators. A reference does not demonstrate effectiveness.
5. Include exact test conditions and adverse outcomes. Never invent reviewers, testimony or measured gains. See the [original comparison materials](docs/Angles-v5-Quick-Actions.md#12-blind-comparison-materials).

## Change the app

Use stable string IDs within each library. Keep JSON as plain text and treat changes to bundled content and links as code review items. Update validation and tests when adding fields. Check the solo and panel assignments separately. Keep a negative test, such as rejecting a blank brief or an incompatible draw.

Run `bun run check` and describe what changed, how you verified it, what remains unknown and any trade-off. For design work include mobile and desktop views with fictional text.
