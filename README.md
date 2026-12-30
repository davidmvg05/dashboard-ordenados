# ORDENADOS

## Overview

ORDENADOS is a 100% local Windows desktop application built with Electron, Nuxt, and TypeScript for managing and organizing payslips by year/month and custom folders. It runs entirely on the user's machine with automatic local PDF text reading, adaptive folder routing rules, internal search, and built-in PDF viewing.

## Links

- Website: https://davidmvg05.github.io/dashboard-ordenados
- Contact: https://davidmvg05.github.io/dashboard-ordenados/contacto
- Privacy Policy: https://davidmvg05.github.io/dashboard-ordenados/privacidade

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
```

## Privacy

ORDENADOS uses 100% local storage and processing. It has no user accounts, no cloud sync, no telemetry, and no tracking.

The only optional, user-initiated external connections are:

- **Update checks via GitHub Releases:** Checked only when requested or enabled by the user to discover newer published versions.
- **Voluntary contact form submission via Web3Forms:** Transmits only the user's email address and a message of up to 200 characters, subject to a 30-day GDPR retention period. Payslips and vault data are never transmitted. In the desktop application, submissions are sent through the main-process IPC handler `feedback:submit` only when explicitly submitted by the user.

## Code Signing Policy

Free code signing provided by SignPath.io, certificate by SignPath Foundation.

Only the author/maintainer (`davidmvg05`) can approve and publish releases. Official release binaries are built in GitHub Actions directly from the public repository.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for the full text.
