在 Codex 中默认按用户级全局规则自动选择。显式调用 $forma 可用于核对。普通翻译、文件操作和指定纯文字的回答不需要生成页面。

其他客户端有三种接入方式
1. 支持 Skill 的主机按原目录加载，保留相对路径。移植源码后执行 npm ci 与 npm run build，确保存在本地 Chrome。不同操作系统不共享 node_modules。
2. 只支持自定义指令的模型可以注入 vendor/portable-instructions.txt。若环境无法直接绘图，要求只返回一个 JSON 并交给本地 finalize。浏览器聊天产品不能自动读取本机目录。
3. 支持 stdio MCP 的宿主可选 node adapters/mcp.mjs，提供只读的 read_forma、check_visualization。使用绝对路径。首次调用可能需要宿主允许。此接口没有文件写入或执行模型代码的功能。

切换模式可在对话中写 [forma: inline] 等。全局规则中只有 automatic 是持久默认值。禁止用模型名称推测工具权限。缺少运行入口时返回公式、图示与具体数值，不虚构运行结果。
