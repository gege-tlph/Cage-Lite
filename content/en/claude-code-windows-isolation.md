title: How to run Claude Code isolated on Windows: native, WSL 2, Docker or a virtual machine
nav: Ways to isolate Claude Code on Windows
description: Claude Code can run natively on Windows, in WSL 2, in a Docker dev container or in a virtual machine. This guide compares what each one keeps out, what it does not, and who it suits.
---
Claude Code runs commands, installs software and edits files on your computer. By default its commands can change any file you can edit and connect to any server you can reach ([official documentation](https://code.claude.com/docs/en/sandboxing)). If that makes you uneasy, give it a boundary.

On Windows there are four common ways to do that.

## The short answer

- **You want to get going and will read each command before approving it**: a native install is enough.
- **You already use a Linux toolchain and only need Claude Code in the terminal**: WSL 2 with Claude Code's own sandbox turned on.
- **Your team needs one shared setup and the project already uses Docker**: a dev container.
- **You also want Claude Desktop and a browser, away from the rest of your PC**: a virtual machine, such as Cage lite.

## Side by side

| | Native Windows | WSL 2 + sandbox | Docker dev container | Cage lite (virtual machine) |
|---|---|---|---|---|
| Files it can read by default | Everything you can | Most files, including your C: drive at `/mnt/c` | The project mounted into the container | The default workspace, projects you open and the download staging folder |
| Files it can write by default | Everything you can | Limited for sandboxed commands | The container and the mounted project | The environment and the shared folders |
| Network control | None built in | Can ask before reaching a site you have not allowed | You configure firewall rules | Opens after 11 checks, closes when the proxy drops |
| Claude Desktop | Windows app, not isolated | Not included | Not included | Included, runs inside the environment |
| Browser | Your own | Your own | You set it up | Built in |
| Setup | Almost none | Enable WSL 2 and install two packages | Docker and a configuration file | An installer and your own proxy |
| Resources | Least | Little | Moderate | Most: a complete virtual machine |

## Native install

The simplest option: run the official install command in PowerShell. The official documentation says that [command sandboxing is not supported on native Windows](https://code.claude.com/docs/en/setup#set-up-on-windows), so your main safeguard is approving commands one by one.

It suits small changes and people who really do read each command.

## WSL 2 with the built-in sandbox

Claude Code's Bash sandbox supports macOS, Linux and WSL 2. Once it is on, commands are limited in where they can write and connect.

Two things to know:

- By default, sandboxed commands can **still read most of your files**, including many credentials. You have to deny those paths yourself.
- The sandbox covers shell commands. When Claude reads or edits files with its built-in tools, permission settings apply instead.

## Docker dev containers

Claude Code is installed in a container, its commands run there, and your project folder is mounted into it. The setup lives in a configuration file, so everyone on the team gets the same one.

The official documentation also warns that, with permission prompts skipped, a malicious project can still take credentials from inside the container. Use it with repositories you trust.

## A virtual machine: how Cage lite does it

[Cage lite](../../) runs a Debian virtual machine on Windows with Claude Code, Claude Desktop and a browser inside it, shown directly in a Windows window. You do not install an operating system or configure its network yourself, and you need neither WSL nor Docker.

It adds two boundaries:

- **Files**: a folder you have not opened does not exist inside the environment.
- **Network**: the limits are enforced outside the virtual machine, so programs inside cannot turn them off, even with `sudo`.

The costs are real too:

- It uses more memory and disk than the other three. The environment's virtual disk starts with a 24 GiB limit.
- You need your own proxy. Without one, the environment cannot go online.
- All projects share one environment and are not isolated from each other.
- It is a community project for Windows only, not an Anthropic product.

## Worth doing whichever you choose

1. **Keep projects in Git and commit often.** Shared folders hold your original files, so a deletion is a real deletion.
2. **Do not hand over your whole user folder or a drive root.** Open only the project you are working on.
3. **Keep production secrets out of project folders.** If Claude can read the project, it can read them.
4. **Look at unfamiliar repositories before running them.** Isolation limits the damage; it does not make malicious code safe.

To try the virtual machine, [download Cage lite](../../#install).
