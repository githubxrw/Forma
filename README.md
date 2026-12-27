# Forma

Forma turns technical questions into visual explanations and interactive experiments. Trace a matrix product from individual factors to the output cell, explore attention weights, or compare two learning rates.

Forma 是一个面向专业知识学习的可视化 Skill。简单问题直接配图讲解，复杂过程可生成离线交互实验。支持中文和英文。

## Quick start

Use Node.js 22 or later and Chrome, Edge or Chromium. For the initial release, use the implementation branch while the pull request is open.

```sh
git clone https://github.com/githubxrw/Forma.git forma
cd forma
# Until the initial PR merges
git switch feat/forma
npm ci
npm run build
node bin/forma.mjs doctor
node bin/forma.mjs finalize examples/matrix.json matrix.html
```

Open `matrix.html` in a browser. Use the numbered steps to follow a derivation, edit a factor, or select another cell. Set `KV_BROWSER` to the browser executable if detection fails.

## Use as a skill

Place the built directory at `~/.codex/skills/forma` and start a new session. Invoke `$forma` or let the host match a knowledge question. Optional automatic routing instructions are in `references/core.md`. Review them before adding them to host rules. The project does not modify global settings on install.

> $forma 请用动画展示矩阵乘法，逐项相乘、累加并写入结果。

For hosts without local tools, use `vendor/portable-instructions.txt` after building. Render returned JSON with the CLI. The portable prompt alone cannot run the renderer.

## Development

`npm test` exercises browser fixtures. Run `node tests/story.mjs test-output` and `node tests/reading.mjs test-output` after the fixture suite. Model evaluation scripts require separate local evidence logs.

See `THIRD_PARTY_NOTICES.md` for dependency notices.
