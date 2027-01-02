// Writes the whole site: node build.mjs
// The home pages come from the texts below, the guides from content/<language>/*.md.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { marked } from 'marked'

const site = 'https://gege-tlph.github.io/Cage-Lite/'
const fork = 'https://github.com/gege-tlph/Claude-Cage'
const latest = fork + '/releases/latest'

// The crab of the desktop icon (packaging/windows/Cage.ico, 256 px grid), without its bars.
export const crab = (cls, color, more = '') => `<svg class="crab ${cls}" viewBox="42 83 172 105" aria-hidden="true"${more}><g class="hop" fill="${color}"><path class="foot" d="M70 160h13v28H70zM145 160h13v28h-13z"/><path class="foot two" d="M97 160h13v28H97zM173 160h13v28h-13z"/><path d="M60 83h136v85H60z"/><path class="claw" d="M42 125h19v22H42z"/><path class="claw" d="M195 125h19v22h-19z"/><g class="look"><path class="eyes" fill="#20201f" d="M97 101h13v24H97zM145 101h13v24h-13z"/></g></g></svg>`

const pages = {
  zh: {
    lang: 'zh-CN', file: 'index.html', root: '', url: site, other: 'en/', otherLang: 'en', otherName: 'English',
    title: 'Cage lite：在 Windows 上隔离运行 Claude Code 和 Claude Desktop',
    description: 'Cage lite 是 Claude Cage 的 Windows 独立分支，免费开源，把 Claude Code、Claude Desktop 和浏览器放进一台隔离的虚拟机里运行，只共享你打开的文件夹。显卡加速，联网先检查再放行，不需要 WSL 或 Docker。',
    nav: [['#room', '隔离'], ['#power', '性能'], ['#install', '安装'], ['#faq', '常见问题'], ['guide/', '教程'], [fork, '源码']],
    kind: 'Claude Code 和 Claude Desktop 的 Windows 隔离环境',
    h1: ['放手交给 <span class="nb">Claude。</span>', '电脑还是你的。'],
    lead: 'Cage lite 让 Claude Code、Claude Desktop 和浏览器住进一台独立的虚拟机。它们在里面大展身手，你的 Windows 清清静静。',
    get: '免费下载', guide: '看使用教程', guideUrl: 'guide/install/',
    needs: 'Windows 10 22H2 或 Windows 11，x64',
    shotAlt: 'Cage lite 的工作台：左侧是浏览器、Claude Desktop、账号、插件和项目，右侧是环境里的终端',
    story: '让 AI 替你敲命令、装软件、改代码，是真的快。让它在你的整台电脑里随便走，是真的慌。所以，我们给了 Claude 一台自己的电脑。',
    room: ['给它一个房间。<br>不是整个家。', ['Claude 只看得到默认工作区、下载暂存目录，和你亲手打开的项目。照片、文档、浏览器里的登录，统统留在门外。', '点一个文件夹，把它交给 Claude。再点一下，收回来。'], '交给它的是原文件，修改会直接生效。重要的项目，记得用 Git 或备份。'],
    mine: '你的电脑', its: 'Claude 看得到的', folders: ['照片', '文档', 'my-app', '合同', '网站', '桌面'], given: 2,
    gate: ['十一道关。<br>全过，才放行。', ['每次启动或换节点，先查出站、DNS、IPv6、共享目录等 11 项。少过一项，外网都不开。', '代理断了？闸门落下，绝不改走你的直连网络。闸门装在虚拟机外面，里面的程序就算拿到 sudo，也打不开。'], '网络与隔离检查：11 项全部通过，外网已放行'],
    power: ['你的显卡，<br>火力全开。', ['浏览器和 Claude Desktop 的画面由你电脑的显卡绘制，直接显示在窗口里。滚动、拖动、3D 网页，都跟着屏幕的刷新率走。'], [['OpenGL 4.5', '网页里的 WebGL 用的是真显卡'], ['AVX-512', '处理器支持的指令，环境里也能用'], ['可变刷新率', '屏幕多快，画面就多快']], '拖一拖，让它转起来'],
    race: ['泡杯茶？<br>来不及了。', '从点下启动到可以干活，由约 80 秒缩短到 41–54 秒。', [['以前', '约 80 秒'], ['现在', '41–54 秒']], '在我们的测试环境上测得，不同电脑会有差异。'],
    accounts: ['工作归工作。<br>生活归生活。', ['每个 Claude 账号都有自己的浏览器、自己的登录状态，还能指定自己的网络出口。几个账号同时开着，各忙各的，互不串门。'], ['工作', '个人', '副业']],
    apps: ['不止 Claude。', ['Claude Desktop 就在窗口里打开，和本机应用一样顺手。', '装上插件，Codex、Antigravity 也能搬进来，还有插件市场里的 MCP 工具。大家住进同一个环境，守同一套规矩。'], '在 Cage lite 窗口中运行的 Claude Desktop'],
    more: ['细节，也下了功夫。', [
      ['HTTP/3，照跑', '出口节点支持 UDP，HTTP/3 和 QUIC 就能用。数据只从出口走。'],
      ['订阅，拿来就用', 'Clash/Mihomo、WireGuard、AmneziaWG、HTTP、SOCKS5 都能导入，中转和出口可以串联。'],
      ['npm 装得顺', '共享项目里可以建符号链接，<code>npm</code>、<code>pnpm</code>、<code>uv</code>、<code>git</code> 不再卡在这一步。'],
      ['内存，有借有还', '内存设为自动，环境用不着的部分会还给 Windows。'],
      ['出错，说人话', '哪一步失败、为什么、保留了什么、看哪份日志，一张卡片写清楚。'],
      ['终端，随你摆', '分屏、独立工作树、多个 Claude 会话并排干活。'],
      ['服务器，一点就到', 'SSH 主机收在侧栏里，也能接入 Tailscale 和局域网设备。'],
      ['更新，不用重来', '在应用里下载补丁就行，环境和数据都会保留。'],
      ['源码，全部公开', 'MIT 许可。每个版本改了什么、还有什么没修好，都写在发布说明里。']]],
    install: ['三步，搬进去。', [
      `下载 <a data-asset="windows-amd64-setup.exe" href="${latest}">安装包</a>并运行。`,
      '安装选项里的「信任 Cage lite 发布者证书」默认勾选。它会把本项目的自签名证书加入当前用户的受信任根证书；不勾选也能使用，但不能自动安装更新。',
      '打开 Cage lite，跟着向导创建本地账户、导入代理，等环境装好。'],
      `网络慢？用<a data-asset="windows-amd64-full-setup.exe" href="${latest}">完整包</a>（约 1.8 GB），系统镜像和软件包都已经带上。`],
    req: ['开始之前', ['x64 的 Windows 10 22H2、Windows 10 企业版 / IoT 企业版 LTSC 2021，或 Windows 11', 'BIOS/UEFI 已开启 CPU 虚拟化，Windows 已开启「Windows 虚拟机监控程序平台」', '环境的虚拟磁盘初始上限为 24 GiB', '自己的代理和 Claude 账号，Cage lite 不提供']],
    faq: ['常见问题', [
      ['Cage lite 和 Claude Cage 是什么关系？', 'Cage lite 是 <a href="https://github.com/Lee-xeo/Claude-Cage">Claude Cage</a> 的独立分支，由另外的维护者开发，只发布 Windows 版。它会按需合入原项目的修复，更新从自己的仓库获取。<a href="guide/cage-lite-vs-claude-cage/">看详细对比</a>。'],
      ['已经装了 Claude Cage，可以换成 Cage lite 吗？', '可以，直接覆盖安装，环境和数据都会保留。'],
      ['需要先装 WSL、Docker 或 Hyper-V 吗？', '不需要 WSL、Docker 和 Hyper-V 管理工具，只要开启「Windows 虚拟机监控程序平台」。'],
      ['隔离是万能的吗？', '不是。共享给它的文件夹可以被修改和删除，同一环境里的项目之间也没有隔离。虚拟机或浏览器自身的漏洞、你在 Windows 上运行项目里的脚本，也不在这层隔离的防护范围内。'],
      ['下载或安装很慢怎么办？', '用完整包安装，首次安装要下载的系统镜像、软件包和开发工具都在里面。'],
      ['和 WSL 2、Docker 比，有什么不同？', 'Cage lite 是一台完整的虚拟机，Claude Desktop 和浏览器也在里面，没打开的文件夹环境里看不到。占用也更多。详细对比见<a href="guide/claude-code-windows-isolation/">几种隔离方案怎么选</a>。'],
      ['有 Mac 版或 Linux 版吗？', 'Cage lite 目前只发布 Windows 版。']]],
    end: ['房间收拾好了。<br>请 Claude 进来吧。', '免费。开源。现在就能用。'],
    foot: [['全部版本', fork + '/releases'], ['反馈问题', fork + '/issues'], ['使用教程', 'guide/'], ['和 Claude Cage 的区别', 'guide/cage-lite-vs-claude-cage/'], ['源代码', fork]],
    legal: ['Cage lite 是独立社区项目，与 Anthropic 无隶属关系。Claude 是 Anthropic 的商标。', '以 MIT 许可发布，随附组件保留各自的许可。'],
  },
  en: {
    lang: 'en', file: 'en/index.html', root: '../', url: site + 'en/', other: '../', otherLang: 'zh-CN', otherName: '简体中文',
    title: 'Cage lite: run Claude Code and Claude Desktop isolated on Windows',
    description: 'Cage lite, an independent Windows fork of Claude Cage, runs Claude Code, Claude Desktop and a browser inside an isolated virtual machine and shares only the folders you open. Free, open source and GPU accelerated, with no WSL or Docker needed.',
    nav: [['#room', 'Isolation'], ['#power', 'Performance'], ['guide/claude-code-windows-isolation/', 'Compare'], ['#install', 'Install'], ['#faq', 'Questions'], [fork, 'Source']],
    kind: 'An isolated home for Claude Code and Claude Desktop on Windows',
    h1: ['Let Claude loose.', 'Keep your PC yours.'],
    lead: 'Cage lite gives Claude Code, Claude Desktop and a browser a virtual machine of their own. They get room to work. Your Windows gets some peace.',
    get: 'Download free', guide: 'View the source', guideUrl: fork,
    needs: 'Windows 10 22H2 or Windows 11, x64',
    shotAlt: 'The Cage lite workbench: browser, Claude Desktop, accounts, plugins and projects on the left, a terminal inside the environment on the right',
    story: 'An AI that runs commands, installs software and edits code for you is seriously fast. Letting it wander through your whole computer is seriously scary. So we gave Claude a computer of its own.',
    room: ['A room of its own.<br>Not the whole house.', ['Claude sees the default workspace, the download staging folder and the projects you open yourself. Photos, documents and browser sign-ins stay outside.', 'Click a folder to hand it over. Click again to take it back.'], 'Claude works on the original files, so changes are real. Keep important projects in Git or backed up.'],
    mine: 'Your computer', its: 'What Claude can see', folders: ['Photos', 'Documents', 'my-app', 'Contracts', 'Website', 'Desktop'], given: 2,
    gate: ['Eleven checks.<br>Then the gate opens.', ['Every start and every change of node begins with 11 checks, including outbound traffic, DNS, IPv6 and shared folders. If one fails, the internet stays shut.', 'Proxy gone? The gate drops, and nothing falls back to your direct connection. The gate stands outside the virtual machine, so not even sudo inside can open it.'], 'Network and isolation checks: all 11 passed and internet access is open'],
    power: ['Your graphics card.<br>All of it.', ['Your own GPU draws the browser and Claude Desktop, straight into the window. Scrolling, dragging and 3D pages keep pace with your screen.'], [['OpenGL 4.5', 'WebGL pages run on the real card'], ['AVX-512', 'If your processor has it, the environment does too'], ['Variable refresh', 'As fast as your screen goes']], 'Drag to spin'],
    race: ['Coffee break?<br>Too late.', 'From click to ready used to take about 80 seconds. Now it takes 41 to 54.', [['Before', 'about 80 s'], ['Now', '41–54 s']], 'Measured on our test environment. Your computer will differ.'],
    accounts: ['Work is work.<br>Home is home.', ['Every Claude account has its own browser, its own sign-in and, if you like, its own network exit. Keep several open at once and none of them gets in another’s way.'], ['Work', 'Home', 'Side project']],
    apps: ['Not just Claude.', ['Claude Desktop opens right in the window and feels like any other app.', 'Add plugins and Codex and Antigravity can move in too, along with MCP tools from the plugin market. One environment, one set of rules.'], 'Claude Desktop running in the Cage lite window'],
    more: ['The little things, too.', [
      ['HTTP/3, ready', 'If your exit node supports UDP, HTTP/3 and QUIC work, and leave through the exit only.'],
      ['Bring your subscription', 'Import Clash/Mihomo, WireGuard, AmneziaWG, HTTP or SOCKS5, and chain a relay with an exit.'],
      ['npm just installs', 'Shared projects support symbolic links, so <code>npm</code>, <code>pnpm</code>, <code>uv</code> and <code>git</code> no longer trip over them.'],
      ['Memory it gives back', 'Set memory to automatic, and what the environment does not need goes back to Windows.'],
      ['Errors in plain words', 'One card says what failed, why, what was kept and which log to read.'],
      ['Terminals your way', 'Split views, separate worktrees and several Claude sessions side by side.'],
      ['Servers one click away', 'SSH hosts live in the sidebar. Tailscale and local network devices can join too.'],
      ['Updates that keep your things', 'Download a patch in the app. Your environment and data stay.'],
      ['All in the open', 'MIT licensed. The release notes (in Chinese) list what changed and what is still broken.']]],
    install: ['Three steps to move in.', [
      `Download the <a data-asset="windows-amd64-setup.exe" href="${latest}">installer</a> and run it.`,
      '“Trust the Cage lite publisher certificate” is checked by default. It adds this project’s self-signed certificate to the current user’s trusted root certificates. Cage lite works without it, but updates cannot install automatically.',
      'Open Cage lite and follow the steps to create a local account, import a proxy and set up the environment.'],
      `Slow connection? The <a data-asset="windows-amd64-full-setup.exe" href="${latest}">full package</a> (about 1.8 GB) already holds the system image and packages.`],
    req: ['Before you start', ['x64 Windows 10 22H2, Windows 10 Enterprise or IoT Enterprise LTSC 2021, or Windows 11', 'CPU virtualization enabled in BIOS/UEFI, and Windows Hypervisor Platform turned on', 'Disk space: the environment’s virtual disk starts with a 24 GiB limit', 'Your own proxy and Claude account; Cage lite provides neither']],
    faq: ['Questions', [
      ['How does Cage lite relate to Claude Cage?', 'Cage lite is an independent fork of <a href="https://github.com/Lee-xeo/Claude-Cage">Claude Cage</a> with its own maintainer, released for Windows only. It takes fixes from the original project as needed and gets updates from its own repository. <a href="guide/cage-lite-vs-claude-cage/">See the full comparison</a>.'],
      ['Can I switch from Claude Cage?', 'Yes. Install Cage lite over it; the environment and data are kept.'],
      ['Do I need WSL, Docker or Hyper-V?', 'You do not need WSL, Docker or the Hyper-V management tools. Only Windows Hypervisor Platform has to be turned on.'],
      ['Does isolation cover everything?', 'No. Folders you share can be changed and deleted, and projects in the same environment are not isolated from each other. Flaws in the virtual machine or browser, and project scripts you run on Windows yourself, are outside what this isolation can protect against.'],
      ['What if downloads are slow?', 'Use the full package. It holds the system image, packages and developer tools that the first setup would otherwise download.'],
      ['How is this different from WSL 2 or Docker?', 'Cage lite is a complete virtual machine with Claude Desktop and a browser inside, and folders you have not opened are not there at all. It also uses more resources. See <a href="guide/claude-code-windows-isolation/">how the options compare</a>.'],
      ['Is there a Mac or Linux version?', 'Cage lite is released for Windows only.']]],
    end: ['The room is ready.<br>Let Claude in.', 'Free. Open source. Ready today.'],
    foot: [['All versions', fork + '/releases'], ['Report a problem', fork + '/issues'], ['Ways to isolate Claude Code', 'guide/claude-code-windows-isolation/'], ['Cage lite vs Claude Cage', 'guide/cage-lite-vs-claude-cage/'], ['Guide (Chinese)', '../guide/'], ['Source code', fork]],
    legal: ['Cage lite is an independent community project and is not affiliated with Anthropic. Claude is a trademark of Anthropic.', 'Released under the MIT license. Bundled components keep their own licenses.'],
  },
}

const ps = list => list.map(t => `<p>${t}</p>`).join('')
const folder = name => `<button type="button" class="folder"><svg viewBox="0 0 64 50" aria-hidden="true"><path d="M2 6a4 4 0 0 1 4-4h18l6 7h28a4 4 0 0 1 4 4v31a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"/><path class="front" d="M2 17h60v27a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"/></svg>${name}</button>`

const langIcon = (href, lang, name) => `<a class="lang" href="${href}" hreflang="${lang}" lang="${lang}" title="${name}" aria-label="${name}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/></svg></a>`
const plain = html => html.replace(/<[^>]+>/g, '')
const attr = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const head = ({ key, a, root, title, description, url, alternates, data, article }) => `<title>${attr(title)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${url}">
${Object.entries(alternates).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}">`).join('\n')}
${alternates.en ? `<link rel="alternate" hreflang="x-default" href="${alternates.en}">\n` : ''}<link rel="icon" href="${root}favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="${a}icon.png">
<meta property="og:site_name" content="Cage lite">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:locale" content="${key === 'zh' ? 'zh_CN' : 'en_US'}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}assets/card-${key}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${a}style.css">
<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(/</g, '\\u003c')}
</script>`

const page = (key, t) => {
  const a = t.root + 'assets/'
  const pic = (name, alt, more = '') => `<img src="${a}${name}-${key}.webp" width="1994" height="1263" alt="${alt}"${more}>`
  const get = `<a class="btn main" data-asset="windows-amd64-setup.exe" href="${latest}">${t.get}</a>`
  return `<!DOCTYPE html>
<!-- Written by build.mjs: change the text there. -->
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${head({ ...t, key, a, alternates: { 'zh-CN': site, en: site + 'en/' }, data: [
    { '@type': 'WebSite', name: 'Cage lite', url: site, inLanguage: ['zh-CN', 'en'] },
    { '@type': 'SoftwareApplication', name: 'Cage lite', description: t.description, operatingSystem: 'Windows 10 22H2, Windows 11', applicationCategory: 'DeveloperApplication', url: t.url, image: site + `assets/card-${key}.png`, screenshot: site + `assets/workbench-${key}.webp`, downloadUrl: latest, sameAs: [fork, 'https://github.com/gege-tlph/Cage-Lite'], license: 'https://opensource.org/license/mit', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@type': 'FAQPage', mainEntity: t.faq[1].map(([q, text]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(text) } })) },
  ] })}
</head>
<body>
<div class="bars" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
<header class="band hero"><div class="in">
<nav><a class="brand" href="./"><img src="${a}icon.png" alt="" width="44" height="44">Cage lite</a>${t.nav.map(([href, name]) => `<a href="${href}">${name}</a>`).join('')}${langIcon(t.other, t.otherLang, t.otherName)}</nav>
<p class="kind">${t.kind}</p>
<h1>${t.h1.join('<br>')}</h1>
<p class="lead">${t.lead}</p>
<div class="go">${get}<a class="btn" href="${t.guideUrl}">${t.guide}</a></div>
<p class="note">${t.needs} <span data-size="windows-amd64-setup.exe"></span></p>
<div class="shot"><div class="perch">${crab('pet', '#fffdf8')}</div><div class="win">${pic('workbench', t.shotAlt)}</div></div>
</div></header>

<main>
<section class="band story"><div class="in"><p>${t.story}</p></div></section>

<section class="band peach" id="room"><div class="in row"><div><h2>${t.room[0]}</h2>${ps(t.room[1])}<p class="note">${t.room[2]}</p></div>
<div class="rooms"><div class="mine"><h3>${t.mine}</h3><div class="shelf">${t.folders.filter((_, i) => i !== t.given).map(folder).join('')}</div></div><div class="cage"><h3>${t.its}</h3><div class="shelf">${folder(t.folders[t.given])}</div>${crab('guest', '#f47a4e')}</div></div></div></section>

<section class="band night" id="gate"><div class="in row flip"><div class="gate">${pic('network-checks', t.gate[2], ' loading="lazy"')}</div><div><h2>${t.gate[0]}</h2>${ps(t.gate[1])}</div></div></section>

<section class="band blue" id="power"><div class="in row"><div><h2>${t.power[0]}</h2>${ps(t.power[1])}</div><div class="spin3d"><canvas id="crab-3d" width="560" height="460" aria-hidden="true"></canvas><p class="note">${t.power[3]}</p></div></div>
<div class="in facts">${t.power[2].map(([n, s]) => `<div><strong>${n}</strong><p>${s}</p></div>`).join('')}</div></section>

<section class="band race"><div class="in"><h2>${t.race[0]}</h2><p class="lead">${t.race[1]}</p>
<div class="tracks">${t.race[2].map(([n, s], i) => `<div class="track ${i ? 'now' : 'old'}"><b>${n}</b><div class="lane"><i></i>${crab('runner', i ? '#f47a4e' : '#a3a29c')}</div><span>${s}</span></div>`).join('')}</div>
<p class="note">${t.race[3]}</p></div></section>

<section class="band sand"><div class="in row flip"><div class="fan" aria-hidden="true">${t.accounts[2].map((n, i) => `<div class="card"><p><i></i><i></i><i></i>claude.ai</p>${crab('', ['#f47a4e', '#1557c0', '#20201f'][i]).replace(i === 2 ? 'fill="#20201f" d="M97 101' : '\0', 'fill="#fffdf8" d="M97 101')}<b>${n}</b></div>`).join('')}</div><div><h2>${t.accounts[0]}</h2>${ps(t.accounts[1])}</div></div></section>

<section class="band night"><div class="in"><h2>${t.apps[0]}</h2><div class="two apps">${ps(t.apps[1])}</div><div class="lean">${pic('claude-desktop', t.apps[2], ' loading="lazy"')}</div></div></section>

<section class="band"><div class="in"><h2>${t.more[0]}</h2><div class="list">${t.more[1].map(([n, s]) => `<div><h3>${n}</h3><p>${s}</p></div>`).join('')}</div></div></section>

<section class="band peach" id="install"><div class="in two"><div><h2>${t.install[0]}</h2><ol>${t.install[1].map(s => `<li>${s}</li>`).join('')}</ol><p class="after">${t.install[2]}</p></div><div><h2>${t.req[0]}</h2><ul>${t.req[1].map(s => `<li>${s}</li>`).join('')}</ul></div></div></section>

<section class="band" id="faq"><div class="in"><h2>${t.faq[0]}</h2><div class="faq">${t.faq[1].map(([q, s], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${s}</p></details>`).join('\n')}</div></div></section>

<section class="band end"><div class="in">${crab('host', '#fffdf8')}<h2>${t.end[0]}</h2><p class="lead">${t.end[1]}</p><div class="go">${get}</div></div></section>
</main>

<footer><div class="in"><div class="links">${t.foot.map(([n, href]) => `<a href="${href}">${n}</a>`).join('')}</div>${ps(t.legal)}</div></footer>
<script src="${a}latest.js" defer></script>
<script src="${a}motion.js" defer></script>
</body>
</html>
`
}

// Guides
const images = JSON.parse(readFileSync(new URL('content/images.json', import.meta.url)))
const order = ['install', 'first-run', 'projects', 'accounts', 'browser-desktop', 'network', 'plugins', 'settings', 'publisher-certificate', 'faq', 'cage-lite-vs-claude-cage', 'claude-code-windows-isolation']
const words = {
  zh: { home: '首页', guides: '使用教程', next: '下一篇', get: '免费下载 Cage lite', pitch: '让 Claude 住进自己的房间。', all: '从安装到第一个项目，按顺序看就行。', listTitle: 'Cage lite 使用教程：在 Windows 上隔离运行 Claude Code', listText: 'Cage lite 中文教程：安装、首次启动、代理、项目与终端、Claude 账号、Claude Desktop、插件、更新和常见问题。' },
  en: { home: 'Home', guides: 'Guides', next: 'Next', get: 'Download Cage lite free', pitch: 'Give Claude a room of its own.' },
}
const read = (key, slug) => {
  const [top, ...rest] = readFileSync(new URL(`content/${key}/${slug}.md`, import.meta.url), 'utf8').split('\n---\n')
  return { slug, body: rest.join('\n---\n'), ...Object.fromEntries(top.split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()])) }
}
const guides = Object.fromEntries(['zh', 'en'].map(key => [key, readdirSync(new URL(`content/${key}/`, import.meta.url)).map(f => f.replace('.md', '')).sort((x, y) => order.indexOf(x) - order.indexOf(y)).map(slug => read(key, slug))]))
const guideUrl = (key, slug = '') => `${pages[key].url}guide/${slug && slug + '/'}`
const updated = file => { try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { cwd: new URL('.', import.meta.url), encoding: 'utf8' }).trim() } catch { return '' } }

const render = (guide, a) => marked.parse(guide.body, { gfm: true })
  .replace(/<img src="img:([\w-]+)" alt="([^"]*)">/g, (_, name, alt) => `<img src="${a}guide/${name}.webp" width="${images[name][0]}" height="${images[name][1]}" alt="${alt}" loading="lazy">`)
  .replace(/<table>/g, '<div class="wide"><table>').replace(/<\/table>/g, '</table></div>')

const shell = (key, up, { title, description, url, alternates, data, main, slug }) => {
  const t = pages[key], w = words[key], a = '../'.repeat(up + (key === 'en' ? 1 : 0)) + 'assets/', home = '../'.repeat(up), twin = slug && guides[key === 'zh' ? 'en' : 'zh'].some(g => g.slug === slug)
  const other = key === 'zh' ? home + 'en/' + (twin ? `guide/${slug}/` : '') : '../'.repeat(up + 1) + (twin ? `guide/${slug}/` : '')
  return `<!DOCTYPE html>
<!-- Written by build.mjs from content/${key}: change the text there. -->
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${head({ key, a, root: a.replace('assets/', ''), title, description, url, alternates, data, article: Boolean(slug) })}
</head>
<body class="doc">
<header class="band slim"><div class="in"><nav><a class="brand" href="${home}"><img src="${a}icon.png" alt="" width="44" height="44">Cage lite</a>${key === 'zh' ? `<a href="${home}guide/">教程</a><a href="${home}#install">下载</a>` : `<a href="${home}#install">Download</a>`}<a href="${fork}">${key === 'zh' ? '源码' : 'Source'}</a>${langIcon(other, t.otherLang, t.otherName)}</nav></div></header>
<main class="band"><div class="in">${main}</div></main>
<aside class="band end small"><div class="in">${crab('host', '#fffdf8')}<h2>${w.pitch}</h2><div class="go"><a class="btn main" data-asset="windows-amd64-setup.exe" href="${latest}">${w.get}</a></div></div></aside>
<footer><div class="in"><div class="links">${t.foot.map(([n, href]) => `<a href="${href.startsWith('http') ? href : home + href}">${n}</a>`).join('')}</div>${ps(t.legal)}</div></footer>
<script src="${a}latest.js" defer></script>
</body>
</html>
`
}
const crumbs = (key, last) => ({ '@type': 'BreadcrumbList', itemListElement: [[words[key].home, pages[key].url], ...(key === 'zh' ? [[words.zh.guides, guideUrl('zh')]] : []), ...(last ? [last] : [])].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) })

const out = [] // [file, html, url, alternates, source file for the date]
for (const [key, t] of Object.entries(pages)) out.push([t.file, page(key, t), t.url, { 'zh-CN': site, en: site + 'en/' }, 'build.mjs'])
for (const key of ['zh', 'en']) guides[key].forEach((g, i) => {
  const url = guideUrl(key, g.slug), w = words[key], next = guides[key][i + 1], source = `content/${key}/${g.slug}.md`
  const both = ['zh', 'en'].every(k => guides[k].some(x => x.slug === g.slug)), alternates = both ? { 'zh-CN': guideUrl('zh', g.slug), en: guideUrl('en', g.slug) } : {}
  const a = key === 'zh' ? '../../assets/' : '../../../assets/'
  const side = key === 'zh' ? `<nav class="side" aria-label="${w.guides}"><a href="../">${w.guides}</a><ol>${guides.zh.map(x => `<li><a href="../${x.slug}/"${x === g ? ' aria-current="page"' : ''}>${x.nav}</a></li>`).join('')}</ol></nav>` : ''
  const main = `<div class="${side ? 'docs' : 'docs alone'}"><article><h1>${g.title}</h1>${render(g, a)}${next ? `<p class="next"><a href="../${next.slug}/">${w.next}${key === 'zh' ? '：' : ': '}${next.nav}</a></p>` : ''}</article>${side}</div>`
  const data = [{ '@type': 'TechArticle', headline: g.title, description: g.description, inLanguage: pages[key].lang, url, image: `${site}assets/card-${key}.png`, author: { '@type': 'Organization', name: 'Cage lite', url: site }, ...(updated(source) && { dateModified: updated(source) }) }, crumbs(key, [g.nav, url])]
  out.push([`${key === 'en' ? 'en/' : ''}guide/${g.slug}/index.html`, shell(key, 2, { title: g.title, description: g.description, url, alternates, data, main, slug: g.slug }), url, alternates, source])
})
out.push(['guide/index.html', shell('zh', 1, { title: words.zh.listTitle, description: words.zh.listText, url: guideUrl('zh'), alternates: {}, data: [crumbs('zh')], main: `<div class="contents"><h1>${words.zh.guides}</h1><p class="lead">${words.zh.all}</p><ol>${guides.zh.map(g => `<li><a href="${g.slug}/">${g.nav}</a><p>${g.description}</p></li>`).join('')}</ol></div>` }), guideUrl('zh'), {}, 'content/zh'])

for (const [file, html] of out) { const to = new URL(file, import.meta.url); mkdirSync(new URL('.', to), { recursive: true }); writeFileSync(to, html) }
writeFileSync(new URL('sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${out.map(([, , url, alternates, source]) => `  <url><loc>${url}</loc>${updated(source) && `<lastmod>${updated(source)}</lastmod>`}${Object.entries(alternates).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`).join('')}</url>`).join('\n')}
</urlset>
`)
writeFileSync(new URL('404.html', import.meta.url), `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>页面不存在 · Cage lite</title>
<link rel="icon" href="/Cage-Lite/favicon.ico" sizes="any">
<link rel="stylesheet" href="/Cage-Lite/assets/style.css">
</head>
<body>
<main class="band end lost"><div class="in">${crab('host', '#fffdf8')}<h1>这间房是空的。</h1><p class="lead">页面不存在，或者已经搬走。<br><span lang="en">This page does not exist or has moved.</span></p><div class="go"><a class="btn main" href="/Cage-Lite/">回到首页</a><a class="btn" href="/Cage-Lite/en/" lang="en">Home in English</a></div></div></main>
</body>
</html>
`)
console.log(out.length, 'pages')
