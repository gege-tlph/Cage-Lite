title: Cage lite 和 Claude Cage 有什么区别？怎么选、怎么换
nav: 和 Claude Cage 的区别
description: Cage lite 是 Claude Cage 的独立分支，只做 Windows 版。这篇说明两者在平台、画面、网络和更新上的区别，谁更适合你，以及怎么从 Claude Cage 换到 Cage lite。
---
[Claude Cage](https://github.com/Lee-xeo/Claude-Cage) 是把 Claude Code 和 Claude Desktop 放进本地隔离环境的开源项目，在 GitHub 上有一万多颗星。Cage lite 是从它分出来的**独立分支**，由另外的维护者开发，不是 Claude Cage 的官方版本，也不是它的精简试用版。

两者的核心思路一样：在你的电脑上运行一台 Debian 13 虚拟机，Claude 在里面工作，只共享你打开的文件夹，联网先检查再放行。这些基础来自 Claude Cage，感谢原项目。

## 先看结论

- **用 Mac 或 Linux，想在手机上接着干活，或者需要中英文以外的界面**：选 [Claude Cage](https://claude-cage.com/)。
- **用 Windows，看重画面流畅、显卡加速和性能**：选 Cage lite。

## 对比

以下按 2026 年 12 月 29 日两边的公开文档整理：Claude Cage 0.2.9，Cage lite 0.3.6。两个项目更新都很快，以各自的发布说明为准。

| | Claude Cage | Cage lite |
|---|---|---|
| 平台 | macOS、Windows、Linux，另有手机端 | 只有 Windows |
| 界面语言 | 十几种 | 简体中文、英文 |
| 画面显示 | 文档没有写显卡加速 | 直接显示在窗口里，默认用本机显卡加速 |
| 处理器指令 | 文档没有写 | 处理器支持的 AVX、AVX2、AVX-512 在环境里可用 |
| 公网 UDP、HTTP/3 | 文档写明受限 | 出口节点支持就能用 |
| 环境浏览器 | Firefox ESR | Chromium |
| 离线完整包 | 发布页没有提供 | 有，约 1.8 GB，首次安装不用再下载系统和软件包 |
| 插件市场 | [cage-plugins](https://github.com/Lee-xeo/cage-plugins) | 用同一个市场 |
| 更新来源 | Claude Cage 的发布页 | Cage lite 自己的发布页 |
| 许可 | MIT | MIT |

## 从 Claude Cage 换到 Cage lite

1. 先保存工作，提交项目里的改动。
2. 在 Claude Cage 里停止环境并退出。
3. 重要的数据先备份：把 `%USERPROFILE%\.claude-cage` 复制到别处。
4. 下载 [Cage lite 安装包](https://github.com/gege-tlph/Claude-Cage/releases/latest)，直接覆盖安装。原来的环境、账号和设置会沿用。

两点提醒：

- 两者使用同一个安装位置和数据文件夹，**不能同时安装**。
- 我们没有逐一测试 Claude Cage 的每个版本，也没有测试过再换回去，所以第 3 步的备份不要省。

## 常见疑问

**Cage lite 会跟进 Claude Cage 的更新吗？** 会按需合入原项目的修复，不是每一项都合，也不保证时间。

**遇到问题找谁？** 用的是 Cage lite，就到 [Cage lite 的 Issues](https://github.com/gege-tlph/Claude-Cage/issues) 反馈，不要去打扰原项目。

**哪个更安全？** 隔离方式同出一源，都能挡住环境访问没有共享的文件夹，也都挡不住你共享进去的文件被修改。想看几种隔离思路的差别，见[几种隔离方案怎么选](../claude-code-windows-isolation/)。

决定试试的话，从[安装教程](../install/)开始。
