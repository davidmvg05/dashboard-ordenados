# ORDENADOS

## Overview

ORDENADOS is a 100% local Windows desktop application built with Electron, Nuxt, and TypeScript for managing and organizing payslips by year/month and custom folders. It runs entirely on the user's machine with automatic local PDF text reading, adaptive folder routing rules, internal search, and built-in PDF viewing.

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
```

## Privacy

ORDENADOS uses 100% local storage and processing. It has no user accounts, no cloud sync, no telemetry, no analytics, and no tracking. Payslips, document contents, and personal data stored in the local vault are never transmitted over the network.

The application only contacts external services in these cases:

- **Update checks (GitHub API):** The app contacts the GitHub API (`https://api.github.com/repos/davidmvg05/dashboard-ordenados/releases/latest`) solely to check whether a newer release is available. No personal data is sent in these requests.
- **Voluntary contact form (Web3Forms):** Only if the user explicitly submits the contact/feedback form (via the main-process IPC handler `feedback:submit`), the app sends solely the email address and message (up to 200 characters) provided by the user, subject to a 30-day GDPR retention period. Payslips and vault data are never included.

## Code Signing Policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

### Project Roles

- **Committers:** `davidmvg05`
- **Reviewers:** `davidmvg05`
- **Approvers:** `davidmvg05`

All official Windows release installers (`ORDENADOS-Setup-*.exe`) are built automatically in GitHub Actions directly from the public repository source code and submitted to SignPath for code signing before being published to GitHub Releases.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for the full text.
