# ORDENADOS

## Overview

ORDENADOS is a 100% local desktop application for **Windows** (x64, ARM64) and **Linux** (x64: AppImage, `.deb`, `.rpm`) built with Electron, Nuxt, and TypeScript for managing and organizing payslips by year/month and custom folders. It runs entirely on the user's machine with automatic local PDF text reading, adaptive folder routing rules, internal search, and built-in PDF viewing.

## Links

- Website: https://davidmvg05.github.io/dashboard-ordenados
- Contact: https://davidmvg05.github.io/dashboard-ordenados/contacto
- Privacy Policy: https://davidmvg05.github.io/dashboard-ordenados/privacy-policy

## Requirements & Local Development / Build

### Requirements

- Node.js 22+
- pnpm

### Commands

```bash
pnpm install
pnpm run typecheck
pnpm run test:core
pnpm run build
pnpm run dist:win
pnpm run dist:linux
```

## Privacy

ORDENADOS uses 100% local storage and processing. It has no user accounts, no cloud sync, no telemetry, no analytics, and no tracking. Payslips, document contents, and personal data stored in the local vault are never transmitted over the network.

The application only contacts external services in these cases:

- **Update checks (GitHub API):** The app contacts the GitHub API (`https://api.github.com/repos/davidmvg05/dashboard-ordenados/releases/latest`) solely to check whether a newer release is available. No personal data is sent in these requests.
- **Voluntary contact form (Web3Forms):** Only if the user explicitly submits the contact/feedback form (via the main-process IPC handler `feedback:submit`), the app sends solely the email address and message (up to 200 characters) provided by the user, subject to a 30-day GDPR retention period. Payslips and vault data are never included.

## Integrity Verification & Unsigned Builds

All official release artifacts for Windows (`ORDENADOS-Setup-x64.exe`, `ORDENADOS-Setup-arm64.exe`) and Linux (`ORDENADOS-linux-x86_64.AppImage`, `ORDENADOS-linux-amd64.deb`, `ORDENADOS-linux-x86_64.rpm`) are built automatically in GitHub Actions directly from this public repository's source code and published alongside a `SHA256SUMS.txt` checksum file.

### Why Windows Installers Are Unsigned

Windows installers are currently distributed **unsigned**. An application for free open-source code signing through the SignPath Foundation was declined due to insufficient initial public adoption, not due to any technical or security issue.

### Verifying Checksums (`SHA256SUMS.txt`)

Download `SHA256SUMS.txt` from the GitHub Release page alongside your installer/package and verify its SHA-256 hash before running it:

**Windows (PowerShell):**

```powershell
Get-FileHash .\ORDENADOS-Setup-x64.exe -Algorithm SHA256
```

Compare the output hash with the corresponding line in `SHA256SUMS.txt` (use `ORDENADOS-Setup-arm64.exe` on Windows ARM64).

**Linux:**

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing
```

### Windows Smart App Control (SAC) Warning

> **Warning:** If **Windows Smart App Control (SAC)** is enabled on your machine, Windows will block unsigned installers and executables with **no per-app exception or "Run anyway" option**. Even if SAC is temporarily disabled to install the application, re-enabling SAC will prevent ORDENADOS from opening.

If you have Windows Smart App Control enabled, you can run ORDENADOS directly from source instead.

### Running from Source

Requires **Node.js 22+** and **pnpm**:

```bash
git clone https://github.com/davidmvg05/dashboard-ordenados.git
cd dashboard-ordenados
pnpm install
pnpm run build
pnpm run start:electron
```

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for the full text.
