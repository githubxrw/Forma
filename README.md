**English** · [简体中文](README.zh-CN.md)

# Forma

**Follow the numbers from input to output.** Forma is a teaching skill for AI coding assistants. Turn technical questions into inline explanations, precise diagrams and interactive experiments that open offline.

[Installation](#installation) · [Usage](#usage) · [Examples](#examples) · [Troubleshooting](#troubleshooting)

![Matrix multiplication from paired factors to the final cell](docs/previews/matrix.gif)

Watch the top-left cell. The blue row supplies 1, 2 and 3. The green column supplies 2, 0 and 1. The products are 2, 0 and 3, so the cell receives 5. This accelerated GIF samples the actual browser animation. In the interactive lesson, change the first 1 to 7 and watch the result become 17.

## More experiments

| Scaled dot-product attention | Gradient descent |
| --- | --- |
| [![Attention weights and 3D vectors](docs/previews/attention.png)](docs/previews/attention.png) | [![Two learning rates](docs/previews/gradient.png)](docs/previews/gradient.png) |
| [attention.json](examples/attention.json) · Lower temperature T and watch the weights concentrate. | [gradient.json](examples/gradient.json) · Compare which path crosses the minimum. |

<details>
<summary>3D coordinates · Why can a fixed point have changing coordinates?</summary>

![Fixed point and curved surface](docs/previews/surface.png)

In [surface.json](examples/surface.json), keep P = (0.6, 0.4, 0.52) fixed. Set α to 1. Now w = 0.52 − α(0.6² + 0.4²) = 0. Rotate the camera to see where the point meets the surface.

</details>

## Installation

Install Git, Node.js 22+ and npm. The first build downloads dependencies. Generated HTML runs offline. Interactive 3D requires WebGL 2.

### Choose your harness

Copy one relative path and paste it at the prompt in the commands below. Paths start at your home directory. Omit quotes, drive letters and the leading tilde.

| Harness | User-level installation path |
| --- | --- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/forma` |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/forma` |
| [Gemini CLI](https://geminicli.com/docs/cli/using-agent-skills/) | `.gemini/skills/forma` |
| [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) | `.copilot/skills/forma` |
| [OpenCode](https://opencode.ai/docs/skills/) | `.config/opencode/skills/forma` |

Some hosts share `.agents/skills`. If a copy already works in `~/.codex/skills/forma` or another location, [update it](#updates) to avoid duplicate discovery. For a custom configuration root, use the location your harness scans.

**Windows · PowerShell**

```powershell
$relative = Read-Host "Skill path from the table"
$dest = Join-Path $HOME $relative
git clone https://github.com/githubxrw/Forma.git "$dest"
if ($LASTEXITCODE -ne 0) { throw "Clone failed" }
Set-Location -LiteralPath $dest
npm.cmd ci
npm.cmd run build
```

**Linux · Bash / macOS · zsh**

```bash
printf 'Skill path from the table: '
read -r relative
dest="$HOME/$relative"
git clone https://github.com/githubxrw/Forma.git "$dest" &&
  cd "$dest" &&
  npm ci &&
  npm run build
```

### Linux browsers and fonts

Forma searches PATH for Chrome, Chromium, Edge and Brave, then checks common locations and Playwright's Chromium. Headless rendering works without a desktop. To download Chromium, run `npx playwright install chromium` in the Forma directory. On supported Ubuntu and Debian systems missing shared libraries, `npx playwright install --with-deps chromium` installs system packages and may require administrator privileges. Install CJK fonts such as `fonts-noto-cjk` for Chinese labels.

On WSL, build on the same side as your harness. Keep Linux and Windows dependencies separate. Start a new session after building.

## Usage

### Ask your assistant

Use `/forma` in Claude Code or `$forma` in Codex. In other harnesses, name Forma in your request. Automatic selection and inline display depend on the host.

```text
Use Forma to animate matrix multiplication. Pause after the first result cell.
Use Forma to compare learning rates 0.2 and 0.8 on x² starting at x = 3.
Use Forma to explain vector projection in one static figure, inline.
```

For optional automatic routing, review [the core instructions](references/core.md) before incorporating them into your host rules. Keep existing instructions intact. Installation does not edit global settings.

### Explore a lesson

- **Follow the computation.** Use the arrow keys, numbered steps or navigation buttons. Click a result cell to trace its inputs.
- **Set the pace.** Pause, replay or adjust speed. Matrix playback stops after one cell unless continuous playback is enabled.
- **Experiment.** Edit a factor and press Tab. In 3D, drag to rotate, scroll to zoom and Shift-drag to pan.
- **Resume later.** Save and restore from the tools menu. Export a snapshot to switch devices. Snapshots and input JSON use different formats.

### Customize an experiment

Save this UTF-8 file as `my-matrix.json` in the Forma directory. Columns of A must match rows of B. The optional `step` selects a zero-based output cell in row-major order. Use `lang` for English controls and supply a title and note.

```json
{
  "type": "matrix",
  "lang": "en",
  "title": "How does the second row contribute?",
  "A": [[2, 1], [0, 3]],
  "B": [[1, 2], [3, 4]],
  "step": 2,
  "note": "Predict the bottom-left entry before stepping through the products."
}
```

```bash
node bin/forma.mjs finalize my-matrix.json my-matrix.html
node bin/forma.mjs finalize my-matrix.json my-matrix.png
node bin/forma.mjs export my-matrix.json my-matrix.svg
```

Open the HTML in a browser. The bottom-left entry is 0 × 1 + 3 × 3 = 9. PNG includes the explanation. SVG exports only the 2D drawing. Existing output files are overwritten.

## Examples

Choose an input from [examples](examples). See [schemas](schemas) for supported fields and [recipes](recipes) for teaching notes.

| Topic | Examples |
| --- | --- |
| Mathematics | [Matrices](examples/matrix.json), [vectors](examples/vector.json), [tangents](examples/function.json), [surfaces](examples/surface.json) |
| Machine learning | [Gradient descent](examples/gradient.json), [attention](examples/attention.json), [RoPE](examples/rope.json), [graph aggregation](examples/graph.json) |
| Physics, statistics and scheduling | [Pendulum](examples/simulation.json), [sampling distributions](examples/distribution.json), [job scheduling](examples/schedule.json) |
| Structure and data | [Algorithms](examples/algorithm.json), [architecture](examples/architecture.json), [concepts](examples/concept.json), [comparisons](examples/comparison.json), [sampled curves](examples/custom.json) |
| Multiple chapters | [Combined lab](examples/lab.json) |

## Troubleshooting

**Browser launch fails.** Run `npx playwright install chromium` or point `KV_BROWSER` to an executable. On Linux use `export KV_BROWSER=/opt/google/chrome/chrome`. In PowerShell adjust the path below.

```powershell
$env:KV_BROWSER = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

To generate HTML without starting a browser, run `node bin/forma.mjs build examples/matrix.json matrix.html`. This skips browser checks and reports `"checked":false`.

**Missing vendor files or blocked npm scripts.** Run `npm ci` and `npm run build` from the directory containing `package.json`. Use `npm.cmd` if PowerShell blocks npm.ps1. The build regenerates bundled examples and schemas. Keep personal experiments outside those directories.

## Updates

Save local edits before updating a Git installation. For ZIP or copied installations, build in a fresh directory and migrate your own experiments separately.

```bash
git pull --ff-only
npm ci
npm run build
```

## Development

```bash
npm test
node tests/story.mjs test-output
node tests/reading.mjs test-output
node bin/forma.mjs benchmark examples/surface.json test-output/surface.html 60
```

Run the fixture suite first to create the output directory. Model evaluation needs separate session logs. See [evaluation](references/evaluation.md), [animation design](references/story.md) and [dependency notices](THIRD_PARTY_NOTICES.md).
