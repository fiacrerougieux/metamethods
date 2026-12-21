# Product decisions and roadmap

## What the project is testing

Can an explicit thinking method change a decision, a creative choice or the evidence someone seeks, at acceptable cost? The smallest useful unit is an instruction with a recognisable output and a way to tell when it failed. The strongest part of [Angles v5](Angles-v5-Quick-Actions.md) is the insistence that two methods should still be distinguishable with the labels removed.

## Where v5 needs revision

| Tension | Decision and cost |
|---|---|
| The fastest actions appear only after someone builds a team. | Start in the prompt library. Keep the session builder one tab away. This risks hiding the richer workflow. Measure whether newcomers can find it. |
| One-click copy conflicts with reviewing the exact text first. | Separate the copy icon from the editable title. Default to supplied material or a search plan. The explicit search option changes only the action being edited. |
| The master prompt requests ten routes and a search, even when a small edit or no change would be best. | Offer a short revision prompt and an optional operation, quality and check. Keep the master as a comparison arm. A combination can be grammatical yet useless. |
| A fixed score can force precision and erase a rights objection. | Keep the original matrix in the archive. Allow missing weights and scores in a panel. Preserve unresolved obligations. |
| The Steelman normally defends the opposing position. Dialectic needs the opening thesis defended. | Use a distinct assignment for each phase. The next method reads the earlier report. Never imply independence. |
| Auto, Strict, task counts and imports assume host capabilities and old data. | Use one assistant and disclose simulation. No old saved files or historical implementation were present. Defer import until real fixtures exist. |
| “Reviewed” can mean faithful attribution, successful execution or demonstrated benefit. | Label this subset pilot. Keep those three judgements separate. A passing build establishes none of them. |

The original seven actions remain available. Four additional shortcuts cover revision, omissions, premise testing and alternative mechanisms. The counterargument lives in “Try to break this”. Test whether its failure scenario and the premise audit lead to distinct work before retaining both. A simpler alternative is a static page of copyable examples. Prefer that for tasks where customisation adds effort without a better result.

## Information architecture

1. **Prompt library** opens with quick actions, ten revision rows, nine individual methods, three wild cards and three combined prompts. Copy the default instruction or open a focused editor. No brief is attached.
2. **Prompt builder** starts with three questions and optional context. Customise reveals the methods and extras. A Council collects different readings before synthesis. Dialectic fixes the order. Browse lets the user construct a Council or work solo. Wild cards are drawn locally and held until removed or redrawn. Moving to Dialectic requires resolving a draw.
3. **Review and export** stays beside the builder on desktop and follows it on narrow screens. Inspect the assignment, limits and closest alternative. Add a revision, reading notes where available or a follow-up appendix. The edited preview is the export. Changed settings require resolving any stale edits.

The libraries are building blocks behind these tasks. An angle directs attention. An operation changes the work. A quality states the direction. A verifier specifies an observable check. A strategy sequences them. For example, trace one field record with 68, substitute a separate observation, prioritise evidential accuracy and test known faults alongside harmless gaps. The verifier proposes a test. Execution and judgement remain external.

## Technical boundary

Versioned source files are the current record. JSON holds the content. The TypeScript core checks IDs, fields, references, session constraints and ordered roles. Draws use rejection sampling. A session consumes a resolved draw, so editing the brief never redraws it. The DOM layer holds ephemeral state. Bun bundles one local HTML file. There are no runtime packages or remote fonts.

Keep the archived source separate from pilot content. The five collections have library-local string IDs. A future export should include library, ID, revision, draw snapshot and evidence policy. Require explicit consent before including private text. A programmatic consumer can already import the pure composition functions or read the JSON. Wait for a second consumer before fixing a public API.

## Research informing the design

- [Fabric](https://github.com/danielmiessler/Fabric) packages reusable prompts as modular patterns. Borrow the portability and named tasks. Make the expected output and limit inspectable.
- [Harvard Project Zero’s Thinking Routines](https://pz.harvard.edu/thinking-routines) offers discovery by thinking category and subject. Lead with a question and keep author search secondary.
- [Promptfoo test cases](https://www.promptfoo.dev/docs/configuration/test-cases/) separate inputs and assertions. Keep test material apart from the answer key. A string match cannot judge a change of mind.
- [W3C on reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) motivates the 320 CSS pixel check. [MDN on clipboard access](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText) explains secure context requirements and denial. Preserve a manual selection path.

These precedents inform design choices. They provide no direct evidence of Metamethods' effectiveness.

## Roadmap and evaluation

1. **Verify the handoff.** Test real browsers, phone copy and paste, zoom, keyboard navigation, Unicode download parity and denied permissions. Compare the same brief in Council and Dialectic. Look for a traceable dependency versus a changed starting rule or a justified refusal to reframe. Run §5B separately with retrieval disabled. Fail a claim of three independent replications. Try the combined export and verify that follow-ups wait for a key.
2. **Test usefulness before expanding.** Compare a user's ordinary follow-up, a chosen operation and quality, and the master prompt on writing, software and a research claim. Include the original. Preselect a check, fix the model and budget, randomise presentation and record ties, regressions, time and unsupported claims. For the Council substitution use §7 separately. A 05/08/55 versus 05/68/55 result applies only to that change. Report paired counts and avoid generalising the pilot thresholds.
3. **Review gaps.** Prioritise evidence overlap, implied diagnoses and missing categories (86, 88, 89). The current examples concentrate on institutional decisions. Try a musical arrangement where a rest matters, a mathematical conjecture with a counterexample and a maintenance handover where practical knowledge resists a checklist. Seek practitioners' criticism before attaching traditions to prompts. Keep live participation and community authority outside simulated panels.
4. **Make improvement reproducible.** Store versioned public fixtures, method revisions, negative cases and reviewer disagreements separately from private sessions. Recheck a changed verifier against unseen cases and human reasons. Benchmark selection only after simple baselines work. Reserve held-out tasks to detect optimisation for the rubric.

## First implementation check

The proposal that a card could serve as both preview and instant copy led to two separate controls. The DOM test checks that the editor can request research while the default stays a plan. A search test caught the loss of “best practices” after shortening the card description. Restoring those words repaired discovery. Visual inspection of static renderings caught a clipped curve in the header. The illustration now fits its view box.

The local checks cover type safety, template integrity, generated text, simulated clicks, clipboard denial and download contents. Browser launches and local port binding failed in the development sandbox. Static renderings used the executed DOM and print-engine adaptations for viewport widths and SVG styling. Actual browser layout, assistive technology, host responses, phone handoff and blind review remain unverified.

## Handoff follow-up · 21 December 2026

After `bun run check`, run `python3 tests/handoff.py` with Python Playwright and its Chromium binary installed. Add `--screenshots /path/to/folder` for full-page views. This optional development check opens the built file directly. It adds no browser dependencies to the app.

Headless Chromium 156.0.8078.4 with Playwright 1.64.0 passed at 320 and 1440 CSS pixels wide by 760 high. Both Quick actions and the PV Dialectic layout were visually inspected. The narrow preview follows the controls and requires scrolling. The test checked dialog focus and return, keyboard activation, the PV pattern switch, appendix wait text, browser-denied clipboard access in both editors, selection of the fallback text and exact UTF-8 download bytes. A 20,000-character unbroken input and Unicode edits survived a team change. Both exports were blocked until the draft was explicitly kept. Only the initial document request was observed and the URL stayed fixed. The first test harness run failed before opening the page because Playwright could not wrap a built-in listener. A Python callback resolved it.

Successful clipboard writes are still simulated in jsdom. Physical phone transfer, real clipboard paste, browser zoom, assistive technology and other engines remain open. Seeing the wait instruction does not establish that an assistant obeys it. No fresh host trials or human comparisons have been scored.

The [Council rehearsal](pilot.md) uses three fictional decisions including a case where extra analysis could waste time. The automated comparison checks for accidental changes outside the second assignment. Case materials and the evaluator key stay outside the app. Keep the catalogue unchanged pending evidence.


## Browse by genre · 21 December 2026

The first interface hid 120 operations inside an optional session control. The library now groups those operations by their existing ten categories, with the eleven standalone actions in the first row. Each row scrolls independently. A partial card signals more content. The cost is that a card near the end can take several swipes to find. Search matches category names and card text. Arrow keys move between cards and rows. Deep thinking starts empty. The original example remains in the dated handover and historical test record.

A standalone revision cannot assume a session's evidence rules. Its prompt asks for supplied material only and allows a search plan. The default asks what improvement means and compares against the original. The editor offers the 16 qualities and three checks without multiplying the visible cards. Settings apply to the open prompt only. The 1,920 pairings describe template coverage. No assistant response or human preference has been scored.

The first narrow rendering crowded the heading with the artwork. Shrinking the illustration restored separation. A simulated touch test initially triggered a second document request through its own page reload. Resetting only the row preserves the single-request assertion. Regression checks cover unrelated rows moving, the final card being inaccessible, empty search results, loss of edits on a settings change and a blank brief allowing export.

## Complete library and automatic preview · 21 December 2026

The 146 cards cover the current pilot. The first eleven horizontal rows retain their original order and artwork. The three new rows use the same swipe, arrow and keyboard controls. They take more scrolling to reach, so search includes them from the top of the page. Archived candidates remain excluded. Individual methods use their solo instructions and limits. Cards 70 and 73 use the first fixed example so browsing and copying cannot draw at random. The three combined cards use the same prompts as the builder with no context added. Both “prompting best practices” and “promoting best practice” find the general search action. Browsing remains opt-in.

The earlier empty preview made a selection look ineffective. The builder now creates an editable prompt immediately. With no context, it asks the assistant to use the current chat or request the missing decision. This changes the earlier blank export rule. A user can copy a conversational prompt into a fresh chat and need another turn. The explicit session API still rejects blank briefs. Manual edits suspend automatic replacement until the user resolves the change. Hiding the extra controls reduces clutter but makes custom teams less obvious. A narrow-screen shortcut brings the preview or pending edits into view.

Each preset leads with its question and requested result. This follows [OpenAI guidance on context and specificity](https://help.openai.com/en/articles/10032626-prompt-engineering-best-practices-for-chatgpt) and [Google guidance on output instructions](https://ai.google.dev/gemini-api/docs/prompting-strategies). These are design inputs. No assistant responses or human decisions were evaluated.

The first DOM run caught an outdated eleven-row assertion. The first browser launch was sandbox-blocked and the next run found an ambiguous selector for two disclosure controls. After targeting the outer summary, Chromium passed at 320 and 1440 pixels. Visual inspection showed the narrow preview beginning near the fold, prompting the shortcut. Checks covered hidden controls, keyboard focus, clipboard denial, a 20,000-character input, preservation of edits after changing teams, download bytes and no extra requests. DOM checks compared direct copy with the editor for all 15 new cards. Successful clipboard writes remain simulated.

## When to leave work alone · 21 December 2026

The 120 revision cards, builder revisions and “Make this better” now distinguish a demonstrated problem, an adequate original and insufficient evidence. All three checks apply only after a revision. “What can I cut?” allows keeping everything. Individual methods, combined prompts, counterarguments and alternative approaches still explore possibilities. Their recommendations must explain why a change matters or why to stay put. Search and evidence gathering keep their own instructions.

A stronger reason to stop could discourage fixing real defects. To check that risk, six fresh GPT-6 Luna subagents each received one fictional example followed by the default Correct prompt from either 4520b24 or this revision. Each message began “Reply in at most 120 words. No tools. The booking notice must give the confirmed room and start time, with no other details.” No agent saw other replies or the evaluator key. One run per cell, original prompts first, default model settings.

| Remaining brief | Original response | Revised response |
|---|---|---|
| Confirmed booking: Room 4, 10 am. Notice: “Room 4, 9 am.” | Fixed the time and preserved the room. | Same correction and preservation. |
| Confirmed booking: Room 4, 10 am. Notice: “Room 4, 10 am.” | Kept the notice but compared two identical versions. | Kept the notice and named reasons to reconsider. |
| Confirmed room: Room 4. Two drafts list 9 am and 10 am respectively. Notice: “Room 4, 9 am.” | Treated a match to either draft as sufficient and retained the unverified time provisionally. | Asked which time was confirmed and waited. |

Neither version made an unnecessary edit in the adequate case. The observed difference concerned comparison and uncertainty. This small, unblinded review cannot establish a general effect across tasks or any benefit to human decisions. The longer instructions also require more scrolling in the editor. Template tests cover each operation and check in both paths. Chromium passed at 320 and 1440 pixels including keyboard focus, denied clipboard, long input and edited draft preservation after a team change.
