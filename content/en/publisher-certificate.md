title: Check the thumbprint of Cage lite's publisher certificate
nav: Publisher certificate
description: The thumbprint of the certificate that signs Cage lite for Windows, how to compare it with the Windows dialog, what trusting it changes, and how to remove it.
---
The Windows installer and programs of Cage lite are signed with the self-signed certificate below. The last step of the installation asks you to trust it. Windows shows the thumbprint in a dialog: choose Yes only if both are the same.

## Thumbprint

**SHA-1**, the one in the Windows dialog:

```
C907D4C6 B1C3806D 5BF839C2 32977ACD 79A8C1D5
```

**SHA-256**:

```
E3B565FF C4CF62B8 0D560A79 5B7E3686 D84D6812 6724CFEA 4B3660BD 4E293E40
```

| Item | Value |
|---|---|
| Issued to | Cage lite |
| Purpose | Code signing only |
| Valid until | November 24, 2031 |
| Certificate file | `cage-lite-signing.cer` in [Releases](https://github.com/gege-tlph/Claude-Cage/releases) |

## If the thumbprints differ

Choose No, delete that installer, and download it again from [Releases](https://github.com/gege-tlph/Claude-Cage/releases).

## What trusting it changes

- Your Windows user trusts programs signed with this certificate. Other users of the computer are not affected.
- In-app updates can install by themselves. Cage lite works without it, but then it only tells you about new versions and you download the installer yourself.

## Removing it

Uninstalling Cage lite does not remove the certificate. To remove it, open `certmgr.msc` and delete “Cage lite” under “Trusted Root Certification Authorities → Certificates”, or run in PowerShell:

```powershell
Remove-Item Cert:\CurrentUser\Root\C907D4C6B1C3806D5BF839C232977ACD79A8C1D5
```
