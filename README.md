# Forma

**让公式里的每一步都看得见。** Forma 是一个可视化教学 Skill，也可以作为独立命令行工具使用。它把结构化数据渲染成可离线打开的 HTML 实验、PNG 图解或 SVG 图形。

*Interactive visual explanations for AI assistants and the command line.* [English quick start](#english-quick-start)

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

需要 Git、Node.js 22 或更高版本和 npm。建议使用 Chrome、Edge 或 Chromium。首次安装需要联网下载依赖，生成的独立 HTML 可离线使用。三维场景需要 WebGL 2。使用 CLI 不需要模型账号或 API Key。

### 选项 A · 安装为 Codex 用户级 Skill

**Windows PowerShell**

```powershell
git clone https://github.com/githubxrw/Forma.git "$HOME\.codex\skills\forma"
Set-Location "$HOME\.codex\skills\forma"
npm.cmd ci
npm.cmd run build
node bin/forma.mjs doctor
```

**macOS / Linux**

```bash
git clone https://github.com/githubxrw/Forma.git ~/.codex/skills/forma
cd ~/.codex/skills/forma
npm ci
npm run build
node bin/forma.mjs doctor
```

打开新的 Codex 会话，输入 `$forma` 检查发现情况。自定义了技能目录的用户请替换上面的路径。目录已存在时直接看[更新](#更新)。

### 选项 B · 只使用独立工具

在自己的项目目录执行以下命令，无需改动全局配置。

```bash
git clone https://github.com/githubxrw/Forma.git forma
cd forma
npm ci
npm run build
node bin/forma.mjs doctor
```

### 验证安装

以下命令均在 Forma 根目录运行。`doctor` 应返回 Node 版本和浏览器路径。执行一次实际渲染以确认浏览器能够启动。

```bash
node bin/forma.mjs validate examples/matrix.json
node bin/forma.mjs finalize examples/matrix.json matrix.html
```

看到 `valid` 和 `"checked":true` 后，双击打开生成的 `matrix.html`。这里的检查表示浏览器已加载页面，数学结论和视觉质量仍需结合具体示例核对。

## 使用

### 在对话中提问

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

### 在 Gemini、DeepSeek 等网页对话中使用

构建后，复制 `vendor/portable-instructions.txt` 的文本到新对话或自定义助手。让模型参照一个示例只返回单个 JSON 对象，保存后使用上面的 `finalize` 命令。网页模型无需直接访问本机文件。只复制提示词不会安装渲染器。其他宿主和可选的只读 MCP 接口见 [接入说明](references/host.md)。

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

**浏览器路径为 null，或者启动失败怎么办？**

可以在仓库根目录执行 `npx playwright install chromium`，或把 `KV_BROWSER` 指向本机浏览器可执行文件，再运行 `doctor`。例如 PowerShell 中使用：

```powershell
$env:KV_BROWSER = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node bin/forma.mjs doctor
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
node bin/forma.mjs doctor
```

## 开发与验证

```bash
npm test
node tests/story.mjs test-output
node tests/reading.mjs test-output
node bin/forma.mjs benchmark examples/surface.json test-output/surface.html 60
```

先运行基础测试以创建输出目录。模型评估需要另备会话记录。详见 [测试说明](references/evaluation.md)、[动画编排](references/story.md) 和 [第三方依赖声明](THIRD_PARTY_NOTICES.md)。

## English quick start

Clone the repository, install Node.js 22+ and use Chrome, Edge or Chromium. To use Forma as a Codex skill, clone into `~/.codex/skills/forma` instead of a project folder. Start a new session and invoke `$forma` after building.

```bash
git clone https://github.com/githubxrw/Forma.git forma
cd forma
npm ci
npm run build
node bin/forma.mjs doctor
node bin/forma.mjs finalize examples/matrix.json matrix.html
```

Open the standalone HTML locally. Click a result cell to trace its factors, edit a value, or scrub the timeline. Use `npx playwright install chromium` if no supported browser is available. For a static figure, use a PNG output path. Browse [examples](examples) for all supported types.
