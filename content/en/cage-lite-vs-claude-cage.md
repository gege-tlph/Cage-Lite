title: Cage lite vs Claude Cage: differences, which to choose and how to switch
nav: Cage lite vs Claude Cage
description: Cage lite is an independent, Windows-only fork of Claude Cage. See how the two differ in platforms, display, networking and updates, which one suits you, and how to switch.
---
[Claude Cage](https://github.com/Lee-xeo/Claude-Cage) is the open-source project that runs Claude Code and Claude Desktop in an isolated local environment, with more than ten thousand stars on GitHub. Cage lite is an **independent fork** with its own maintainer. It is not an official Claude Cage edition, nor a cut-down trial.

The core idea is the same: a Debian 13 virtual machine on your computer where Claude works, sharing only the folders you open and going online only after checks. That foundation comes from Claude Cage, and we are grateful for it.

## The short answer

- **You use a Mac or Linux, want to continue work from a phone app, or need a language other than Chinese or English**: choose [Claude Cage](https://claude-cage.com/).
- **You use Windows and care about smooth, GPU-accelerated display and performance**: choose Cage lite.

## Side by side

Based on both projects' public documentation on 29 December 2026: Claude Cage 0.2.9 and Cage lite 0.3.6. Both change quickly, so check their release notes.

| | Claude Cage | Cage lite |
|---|---|---|
| Platforms | macOS, Windows and Linux, plus a phone app | Windows only |
| Interface languages | More than ten | Simplified Chinese and English |
| Display | GPU acceleration is not documented | Drawn directly in the window, accelerated by your graphics card by default |
| Processor instructions | Not documented | AVX, AVX2 and AVX-512 available inside if your processor has them |
| Public UDP and HTTP/3 | Documented as restricted | Work when the exit node supports them |
| Environment browser | Firefox ESR | Chromium |
| Full offline package | Not on the release page | Yes, about 1.8 GB, so the first setup does not download the system and packages |
| Plugin market | [cage-plugins](https://github.com/Lee-xeo/cage-plugins) | The same market |
| Updates from | Claude Cage releases | Cage lite's own releases |
| License | MIT | MIT |

## Switching from Claude Cage

1. Save your work and commit changes in your projects.
2. Stop the environment in Claude Cage and quit.
3. Back up important data: copy `%USERPROFILE%\.claude-cage` somewhere else.
4. Download the [Cage lite installer](https://github.com/gege-tlph/Claude-Cage/releases/latest) and install over it. Your environment, accounts and settings carry over.

Two things to know:

- Both use the same install location and data folder, so they **cannot be installed side by side**.
- We have not tested every Claude Cage version, nor switching back afterwards. Do not skip the backup in step 3.

## Common questions

**Does Cage lite follow Claude Cage's updates?** It takes fixes from the original project as needed. Not every change is taken, and there is no schedule.

**Where do I report problems?** If you use Cage lite, report them in [Cage lite's issues](https://github.com/gege-tlph/Claude-Cage/issues), not to the original project.

**Which one is safer?** The isolation has the same origin. Both keep the environment away from folders you have not shared, and neither protects shared files from being changed. For the wider picture, see [ways to isolate Claude Code on Windows](../claude-code-windows-isolation/).

Ready to try it? [Download Cage lite](../../#install).
