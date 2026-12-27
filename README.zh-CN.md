[English](README.md) · **简体中文**

# Forma

**让公式里的每一步都看得见。** Forma 是一个可视化教学 Skill，适用于多种 AI 编程助手。它把结构化数据渲染成可离线打开的 HTML 实验、PNG 图解或 SVG 图形。

[安装](#安装) · [使用](#使用) · [示例库](#示例库) · [常见问题](#常见问题)

![矩阵乘法动画，从行列取数、配对相乘、累加到写回结果格](docs/previews/matrix.gif)

**先看左上角的结果格。** 蓝色行取出 1、2、3，绿色列取出 2、0、1。三个乘积依次是 2、0、3，最后把 5 写回结果矩阵。上图是从浏览器实际渲染的推导步骤采样制作的加速 GIF。安装后打开 HTML，可以停在任一步，把第一个 1 改成 7，观察结果变成 17。

## 更多实验

点击截图可查看原图。每张图下方的 JSON 都能用同一条命令渲染。

| 缩放点积注意力 | 梯度下降 |
| --- | --- |
| [![注意力权重与三维向量](docs/previews/attention.png)](docs/previews/attention.png) | [![两种学习率的下降轨迹](docs/previews/gradient.png)](docs/previews/gradient.png) |
| [attention.json](examples/attention.json) · 降低温度 T，观察权重如何集中。 | [gradient.json](examples/gradient.json) · 从同一点出发，比较两条路径何时跨过最低点。 |

<details>
<summary>三维坐标变换 · 为什么点没动，坐标却变了？</summary>

![固定点和可变曲面](docs/previews/surface.png)

打开 [surface.json](examples/surface.json) 对应的实验。固定 P = (0.6, 0.4, 0.52)，将 α 调到 1，此时 w = 0.52 − α(0.6² + 0.4²) = 0。旋转视角验证点与曲面的关系。

</details>

## 安装

需要 Git、Node.js 22 或更高版本及 npm。首次构建需要联网下载依赖。三维实验需要 WebGL 2，生成的 HTML 可以离线打开。

### 选择宿主

先从表中复制所用工具对应的相对路径，运行下方命令时粘贴到提示符。不要加引号、波浪号或盘符。安装位置从当前用户的主目录开始。

| 宿主 | 用户级安装路径 |
| --- | --- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/forma` |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/forma` |
| [Gemini CLI](https://geminicli.com/docs/cli/using-agent-skills/) | `.gemini/skills/forma` |
| [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) | `.copilot/skills/forma` |
| [OpenCode](https://opencode.ai/docs/skills/) | `.config/opencode/skills/forma` |

只需安装一份到所选宿主能发现的目录。部分工具共用 `.agents/skills`。若已有 `~/.codex/skills/forma` 或其他可用副本，请直接[更新](#更新)，避免重复发现。自定义配置目录时，以宿主实际扫描位置为准。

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

### Linux 浏览器与字体

Forma 会查找 PATH 中的 Chrome、Chromium、Edge 和 Brave，也支持常用系统位置与 Playwright 安装的 Chromium。无桌面服务器可无头渲染。若系统没有浏览器，在 Forma 目录执行 `npx playwright install chromium`。在支持的 Ubuntu / Debian 上，如还缺共享库，可执行 `npx playwright install --with-deps chromium`，该命令可能需要管理员权限并安装系统依赖。中文显示为方框时，请安装系统的 CJK 字体，例如 `fonts-noto-cjk`。

Windows 和 WSL 请在实际运行宿主的一侧分别安装，勿共用 node_modules。完成构建后，重启宿主或新建会话。



## 使用

### 在对话中提问

在 Claude Code 中可输入 `/forma`，Codex 中可用 `$forma`。其他宿主可直接描述任务并指明“请用 Forma”，具体触发方式由宿主决定。下方命令均以 Forma 安装目录为工作目录。

```text
$forma 用动画演示矩阵乘法，算完第一个结果格后停下。
$forma 比较学习率 0.2 和 0.8，展示 x² 从 x=3 出发的第一步。
$forma 用一张静态图说明向量投影，直接显示在对话里。
```

支持隐式调用的宿主也可直接提问。希望在简单问答中预加载教学规则时，可先审阅 [核心指令](references/core.md)，再把这一段合并到自己的全局规则中，保留其他已有内容。安装命令不会自动修改全局规则。宿主能否内联显示图片取决于其工具能力。

### 在实验中操作

- **分步学习**：用左右方向键或上一步、下一步导航。点击右侧阶段或编号定位推导，点击结果格查看其来源。
- **控制节奏**：点击播放、暂停或重看，调节倍速。矩阵默认完成一个格子后停下，勾选连续播放可继续计算。
- **对照实验**：在右侧修改乘数，按 Tab 提交。三维视图可拖动旋转、滚轮缩放、按住 Shift 拖动平移。
- **保留进度**：实验工具支持保存、恢复和导入导出。跨设备请携带 JSON 快照。快照和 CLI 输入文件结构不同。

### 自定义实验

将以下内容保存为 UTF-8 文件 `my-matrix.json`。A 的列数必须与 B 的行数相同。可选的 `step` 从 0 开始，按行选择结果格。

```json
{
  "type": "matrix",
  "title": "第二行怎样参与计算？",
  "A": [[2, 1], [0, 3]],
  "B": [[1, 2], [3, 4]],
  "step": 2,
  "note": "先预测左下角的结果，再逐项检查。"
}
```

```bash
node bin/forma.mjs finalize my-matrix.json my-matrix.html
node bin/forma.mjs finalize my-matrix.json my-matrix.png
node bin/forma.mjs export my-matrix.json my-matrix.svg
```

左下角应为 0 × 1 + 3 × 3 = 9。PNG 包含讲解，SVG 仅导出二维绘图区。已有同名输出会被覆盖。

## 示例库

从 [examples](examples) 选一个 JSON 替换命令中的输入路径。各类型支持的字段见 [schemas](schemas)，讲解顺序见 [recipes](recipes)。

| 领域 | 示例 |
| --- | --- |
| 数学 | [矩阵](examples/matrix.json)、[向量](examples/vector.json)、[函数与切线](examples/function.json)、[曲面](examples/surface.json) |
| 机器学习 | [梯度下降](examples/gradient.json)、[注意力](examples/attention.json)、[RoPE](examples/rope.json)、[图聚合](examples/graph.json) |
| 物理、统计与调度 | [单摆](examples/simulation.json)、[均值分布](examples/distribution.json)、[车间调度](examples/schedule.json) |
| 结构与数据 | [算法](examples/algorithm.json)、[架构](examples/architecture.json)、[概念](examples/concept.json)、[对照](examples/comparison.json)、[采样曲线](examples/custom.json) |
| 多章节 | [组合实验](examples/lab.json) |

## 常见问题

**浏览器启动失败怎么办？**

Linux 可以设置 `export KV_BROWSER=/opt/google/chrome/chrome`，请换成实际的可执行文件路径。

可以在仓库根目录执行 `npx playwright install chromium`，或把 `KV_BROWSER` 指向本机浏览器可执行文件。例如 PowerShell 中使用：

```powershell
$env:KV_BROWSER = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

只需生成 HTML 时可运行 `node bin/forma.mjs build examples/matrix.json matrix.html`，该命令跳过浏览器检查，返回 `"checked":false`。

**缺少 vendor 文件或 npm 脚本无法执行？**

确认当前目录包含 `package.json`，依次运行 `npm ci` 和 `npm run build`。Windows PowerShell 若阻止 npm.ps1，可改用 `npm.cmd`。构建会从目录脚本重新生成内置示例和规范，请将个人实验另存到仓库之外。

## 更新

仅对 Git 克隆的安装目录执行以下命令。若本地有修改，请先保存。手动复制或 ZIP 安装的用户可在新目录重新安装并验证，再迁移个人实验。

```bash
git pull --ff-only
npm ci
npm run build
```

## 开发与验证

```bash
npm test
node tests/story.mjs test-output
node tests/reading.mjs test-output
node bin/forma.mjs benchmark examples/surface.json test-output/surface.html 60
```

先运行基础测试以创建输出目录。模型评估需要另备会话记录。详见 [测试说明](references/evaluation.md)、[动画编排](references/story.md) 和 [第三方依赖声明](THIRD_PARTY_NOTICES.md)。
