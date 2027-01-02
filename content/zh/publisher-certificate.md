title: 核对 Cage lite 的发布者证书指纹
nav: 发布者证书
description: Cage lite Windows 安装包的签名证书指纹，怎么和 Windows 弹窗里的核对，信任后有什么用，以后怎么移除。
---
Cage lite 的 Windows 安装包和程序用下面这张自签名证书签名。安装的最后一步会请你信任它，Windows 会弹窗显示指纹，两边一致再选“是”。

## 指纹

**SHA-1**，Windows 弹窗里显示的就是它：

```
C907D4C6 B1C3806D 5BF839C2 32977ACD 79A8C1D5
```

**SHA-256**：

```
E3B565FF C4CF62B8 0D560A79 5B7E3686 D84D6812 6724CFEA 4B3660BD 4E293E40
```

| 项目 | 内容 |
|---|---|
| 颁发给 | Cage lite |
| 用途 | 仅用于代码签名 |
| 到期 | 2031 年 11 月 24 日 |
| 证书文件 | [Releases](https://github.com/gege-tlph/Claude-Cage/releases) 里的 `cage-lite-signing.cer` |

## 指纹不一致

选“否”，删掉这个安装包，再从 [Releases](https://github.com/gege-tlph/Claude-Cage/releases) 重新下载。

## 信任后有什么变化

- 当前 Windows 用户会信任用这张证书签名的程序，其他用户不受影响。
- 应用内更新可以自动安装。不信任也能使用 Cage lite，但更新只会提醒，要自己下载安装包。

## 移除

卸载 Cage lite 不会移除证书。不再使用时，打开 `certmgr.msc`，在“受信任的根证书颁发机构 → 证书”里删除“Cage lite”，或在 PowerShell 运行：

```powershell
Remove-Item Cert:\CurrentUser\Root\C907D4C6B1C3806D5BF839C232977ACD79A8C1D5
```
