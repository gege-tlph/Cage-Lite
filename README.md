<img src="assets/icon.png" alt="" width="96">

# Cage lite

**放手交给 Claude。电脑还是你的。**

在 Windows 上隔离运行 Claude Code 和 Claude Desktop：它们和浏览器都住在一台独立的 Linux 虚拟机里，只共享你打开的文件夹。免费开源，不需要 WSL 或 Docker。

**Run Claude Code and Claude Desktop in an isolated virtual machine on Windows.** [English page](https://gege-tlph.github.io/Cage-Lite/en/)

[![Release](https://img.shields.io/github/v/release/gege-tlph/Claude-Cage)](https://github.com/gege-tlph/Claude-Cage/releases/latest)

**[下载最新版](https://github.com/gege-tlph/Claude-Cage/releases/latest) · [介绍页](https://gege-tlph.github.io/Cage-Lite/) · [使用教程](https://gege-tlph.github.io/Cage-Lite/guide/) · [源代码](https://github.com/gege-tlph/Claude-Cage) · [反馈问题](https://github.com/gege-tlph/Claude-Cage/issues)**

![Cage lite 工作台](assets/workbench-zh.webp)

## 主要功能

- **隔离环境**：QEMU 运行的 Debian 13 虚拟机，Claude 只能看到默认工作区、你打开的项目文件夹和下载暂存目录。
- **外网先检查再放行**：启动或换节点后先跑 11 项网络与隔离检查，全部通过才开外网；代理断开时不会改走直连。
- **画面直接显示在窗口里**：环境浏览器和 Claude Desktop 默认用本机显卡加速。
- **终端与项目**：Claude 终端、普通终端、分屏、独立工作树。
- **自己的代理**：Clash/Mihomo 订阅或配置、HTTP/SOCKS5 节点，可串联中转和出口。
- **插件**：MCP 工具和工作台页面，也能带 Codex、Antigravity 等桌面应用。

## 安装

1. 从[最新版本](https://github.com/gege-tlph/Claude-Cage/releases/latest)下载 `Cage-X.Y.Z-windows-amd64-setup.exe` 并运行。
2. 打开 Cage lite，按向导创建本地账户、导入代理，等环境装好。

网络慢、首次安装总在下载时失败的，改用 `Cage-X.Y.Z-windows-amd64-full-setup.exe`（约 1.8 GB），系统镜像和软件包都已经带上。

## 运行要求

- x64 的 Windows 10 22H2、Windows 10 企业版 / IoT 企业版 LTSC 2021，或 Windows 11
- BIOS/UEFI 开启 CPU 虚拟化，Windows 开启「Windows 虚拟机监控程序平台」
- 自己的代理和 Claude 账号，Cage lite 不提供

## 关于这个仓库

这里只放介绍页；文案在 `build.mjs` 里，改完运行 `node build.mjs` 生成两个网页。源代码、安装包和问题反馈都在 [gege-tlph/Claude-Cage](https://github.com/gege-tlph/Claude-Cage)。

Cage lite 是 [Claude Cage](https://github.com/Lee-xeo/Claude-Cage) 的独立分支，以 [MIT](LICENSE) 许可发布。它是独立社区项目，与 Anthropic 无隶属关系。
