---
name: forma
description: "Use automatically for professional or academic knowledge questions, even without a request for visuals. Explain, derive, compare, teach and explore concepts, formulas, papers, algorithms, physics, engineering, economics and follow-ups. 专业知识问答、原理、推导、对比、论文讲解、为什么、如何理解、继续调整实验。Choose inline figures before HTML. Exclude ordinary edits, translation, status and operations."
---

# Forma

Use references/core.md as the host-preloaded fallback for simple knowledge and implicit follow-ups. For diagrams use the workflow below. For explanations of a process read references/story.md. Use built-in guided experiments before writing new animation code. Set step to the zero-based target node, matrix entry or iteration. For gradient use separate scalar rate and other. Validate generated values against the initial view. Respect explicit user format. Resolve paths beside this file. Work in a fresh output folder in the user's workspace, never inside the installation. Retain the candidate for revisions. No network or installation needed at runtime with Node 22+ and local Chromium.

1. Identify the precise question, level, and one observation that answers it. Start with the conclusion. Label assumptions, source, units and simplifications. For current facts use verified primary sources. Do not present illustrative data as measurements.
2. Choose the lowest sufficient level below. Check available tools, do not guess from provider names. No need to announce the level. Prefer direct figures inline with explanation. Skip generic page offers.
3. For a drawing use the router. Read only the matching example and recipe. Copy its structure, change facts and parameters. Read references/contract.md for extensions. Do not reimplement the runtime. For implicit follow-ups edit the previous candidate, preserve IDs and unchanged settings, render a new revision.
4. Ask the learner to predict one meaningful change when helpful, explain what changes and what stays fixed. Narrate the result using the same symbols as the graphic. For advanced readers include assumptions, limiting cases and derivation. For engineering include shape, cost and data flow. Use the learner's language.
5. Deliver the actual output. Inspect rendered images for overlaps and verify a numerical invariant. If unable to run, state which checks were skipped. Never call a passing build proof of teaching quality or smooth hardware performance.

## Output
- V0 definition, abbreviation, user text only: concise prose or math. No files.
- V1 simple structure: native diagram if supported, otherwise Markdown, aligned formula or labeled text.
- V2 precise static: render PNG and embed beside explanation. V3 process: 2–4 stills using step or parameter changes. No HTML delivery for either.
- V4 manipulation: native component if supported, otherwise portable HTML. V5 coupled views or simulation: full lab. Do not claim an unexecuted code block is live.
- No tools: follow references/lite.md. With no browser use native math, diagram or a table. If interaction required deliver HTML via build and disclose untested environment.
- Modes [forma: automatic|inline|interactive|on-demand|off] in current user or host rules. Default automatic. Explicit requests take priority. On-demand requires explicit visual intent. Off suppresses automatic use.
- For facts from a paper retain section, page or equation in source. Follow references/teaching.md for research, comparisons or multi-step lessons.

## Router
For each key read examples/KEY.json and recipes/KEY.md. Shapes in schemas/KEY.json. Select by relationship, not discipline.
|Key|Use|
|---|---|
|vector|dot product, angle, projection|
|surface|coordinate change, fixed point P|
|function|polynomial, derivative, tangent|
|gradient|descent and learning rates|
|matrix|row by column multiplication|
|attention|Q,K,V scaled attention|
|rope|independent pairs, relative positions|
|graph|neighborhood propagation|
|architecture|systems, Transformer blocks|
|algorithm|ordered steps and data flow|
|distribution|sampling and central limit|
|simulation|pendulum, time evolution|
|schedule|machine assignment and Gantt|
|comparison|paired series, categories|
|concept|labeled relationships|
|custom|sampled ordered x,y points|
|lab|combine related experiments|
For unsupported topics compose lab views, provide sampled data from a checked model or use native figures. Never force a mismatched analogy. Prefer Archify for repository diagrams or explicit Archify requests. Avoid duplicate output.

## Commands
Replace ROOT with absolute skill folder. Quote paths.
- node "ROOT/bin/forma.mjs" finalize candidate.json figure.png
- node "ROOT/bin/forma.mjs" finalize candidate.json lesson.html
- node "ROOT/bin/forma.mjs" benchmark candidate.json result.html
- node "ROOT/bin/forma.mjs" doctor
- node "ROOT/bin/forma.mjs" validate candidate.json
- node "ROOT/bin/forma.mjs" build candidate.json lesson.html

For a JSON-only integration return exactly one candidate, no fences. For errors repair the indicated path only, rerun twice at most, then explain the remaining issue and use the closest working presentation. Do not invent missing dimensions. See references/performance.md for benchmarking.


