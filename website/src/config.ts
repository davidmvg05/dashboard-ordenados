export const APP_VERSION = '0.1.0'
export const DOWNLOAD_AVAILABLE = true
export const GITHUB_REPO_URL = 'https://github.com/davidmvg05/dashboard-ordenados'
export const INTEGRITY_README_URL = `${GITHUB_REPO_URL}#integrity-verification--unsigned-builds`

export type DownloadTargetId =
  | 'win-x64'
  | 'win-arm64'
  | 'linux-appimage'
  | 'linux-deb'
  | 'linux-rpm'

export type DownloadPlatform = 'windows' | 'linux'

export interface DownloadTarget {
  readonly id: DownloadTargetId
  readonly label: string
  readonly url: string
  readonly isWindows: boolean
}

export const DOWNLOAD_TARGETS: readonly [DownloadTarget, ...DownloadTarget[]] = [
  {
    id: 'win-x64',
    label: 'Windows (x64)',
    url: `${GITHUB_REPO_URL}/releases/latest/download/ORDENADOS-Setup-x64.exe`,
    isWindows: true
  },
  {
    id: 'win-arm64',
    label: 'Windows (ARM64)',
    url: `${GITHUB_REPO_URL}/releases/latest/download/ORDENADOS-Setup-arm64.exe`,
    isWindows: true
  },
  {
    id: 'linux-appimage',
    label: 'Linux x64 (AppImage)',
    url: `${GITHUB_REPO_URL}/releases/latest/download/ORDENADOS-linux-x86_64.AppImage`,
    isWindows: false
  },
  {
    id: 'linux-deb',
    label: 'Linux x64 (.deb)',
    url: `${GITHUB_REPO_URL}/releases/latest/download/ORDENADOS-linux-amd64.deb`,
    isWindows: false
  },
  {
    id: 'linux-rpm',
    label: 'Linux x64 (.rpm)',
    url: `${GITHUB_REPO_URL}/releases/latest/download/ORDENADOS-linux-x86_64.rpm`,
    isWindows: false
  }
] as const

export const DOWNLOAD_URL = DOWNLOAD_TARGETS[0].url

export const WEB3FORMS_ACCESS_KEY = '972fe5bc-5029-4d01-948b-04794e493877'
export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'

export const AUTHOR_LINKS = {
  linkedin: 'https://www.linkedin.com/in/david-gomes-marketing',
  portfolio: 'https://davidgomes-portfolio.vercel.app/',
  github: 'https://github.com/davidmvg05'
} as const
