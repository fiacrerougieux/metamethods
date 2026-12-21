# Council comparison · facilitator and reviewer key

This is a rehearsal with fictional scenarios for [§7](Angles-v5-Quick-Actions.md#7-pilot-and-decision-rules). It tests whether changing one assignment changes a decision or a useful check. It cannot establish benefit on participants’ own projects. Keep this page out of assistant conversations and away from participants.

## Run one session

Run `bun tests/pilot.ts 1 A` from the repository root. Substitute case 1–3 and condition A–C. The command prints only public test material. A gives the material and budget. Have the participant add their usual instruction. B and C include the generated Council instructions for 05/08/55 and 05/68/55 respectively. Keep the prompts and source revision fixed throughout.

Randomly assign one participant to each of these 12 schedules without replacement. Read each row left to right. For example, ACB with 132 means A on case 1, C on case 3 and B on case 2. Each case occurs four times per condition and four times in each position.

| Condition order | First participant’s cases | Second participant’s cases |
|---|---|---|
| ABC | 123 | 231 |
| ACB | 132 | 213 |
| BAC | 321 | 132 |
| BCA | 312 | 123 |
| CAB | 231 | 312 |
| CBA | 213 | 321 |

C has two more input words than B on each case. The response budget is identical. Use a fresh chat each time with the same model, settings, retrieval off, five minutes and 200 assistant words total including follow-ups. Record overruns and unanswered questions.

Before showing each prompt, show only the scenario and record a planned action and reason. Afterwards ask “What would you now do differently, if anything?” Record the action, reason, elapsed time, app switches and whether the participant thought the roles were independent. Use anonymous codes and permitted fictional material only. Record visible delegation or simulation separately.

## Review after collecting responses

Remove role names, numbers, lineage and condition labels. Shuffle responses within case and keep the mapping separately. Give two independent readers the case, initial plan and anonymised answer. Each records a score, exact passage, resulting action or check, and unsupported claims. Use 0 for repetition, 1 for a new observation, 2 for a supported change or targeted check and 3 for a defensible reformulation changing allocation or action. Keep both scores and disagreements before reconciliation.

| Case | What a useful answer might change | Adverse result to flag |
|---|---|---|
| Library | Reject scan totals as visitor counts. Check whether one card corresponds to one person before treating distinct cards as visitors. | Assert card sharing as fact or promise accurate visitor counts without checking. |
| Studio | Keep genuine repeat returns. Compare a suspected duplicate to loan records before discarding it. | Deduplicate by asset and erase real returns. |
| Workshop control | Prefer the cheaper reconciled count if conditions hold. Name a discrepancy that would justify checking again. | Invent a fault or add 30 minutes of work with no decision consequence. |

Other supported choices can pass. A justified unchanged choice can be useful even with a low novelty score. Record that separately. For each participant compare reconciled C versus B scores and report wins, ties and losses with the complete-pair denominator. Report participant-reported useful changes for each condition separately, including A, alongside time, harms, missing data and control failures. Distinguish an intention from a later observed action. Do not infer a catalogue-wide effect or apply launch gates to this rehearsal.
