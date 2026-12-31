import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { app, BrowserWindow, Menu, nativeTheme, protocol, screen, session } from 'electron'
import { getDefaultVaultRoot, isAllowedIpcSenderUrl, readAppConfig } from './app-config'
import { registerIpcHandlers } from './ipc'
import { VaultStore } from './store'
import { assertRealPathInsideRoot, isPathInsideRoot, resolveSafePath } from './vault'

app.setName('Dashboard Ordenados')
app.disableHardwareAcceleration()
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=256 --optimize-for-size')

// Register privileged app protocol before app.whenReady()
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
    },
  },
])

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf',
}

let mainWindow: BrowserWindow | null = null

function getStaticRoot(): string {
  return path.resolve(app.getAppPath(), '.output', 'public')
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase()
  return MIME_TYPES[ext] ?? 'application/octet-stream'
}

function registerAppProtocol(store: VaultStore): void {
  const staticRoot = getStaticRoot()

  protocol.handle('app', async (request) => {
    try {
      const url = new URL(request.url)

      // app://doc/<docId> -> serve validated PDF from the internal vault
      if (url.hostname === 'doc') {
        let docId: string
        try {
          docId = decodeURIComponent(url.pathname.replace(/^\/+/, ''))
        } catch {
          return new Response('Pedido inválido', { status: 400 })
        }
        if (
          !docId ||
          docId.includes('/') ||
          docId.includes('\\') ||
          docId.includes('\0') ||
          docId.includes('..')
        ) {
          return new Response('Pedido inválido', { status: 400 })
        }

        const doc = await store.findDocumentById(docId)
        if (!doc) {
          return new Response('Documento não encontrado', { status: 404 })
        }

        const absPdfPath = resolveSafePath(store.filesRoot, doc.relativePath)
        const realPdfPath = await assertRealPathInsideRoot(store.filesRoot, absPdfPath)
        const buffer = await fs.readFile(realPdfPath)
        return new Response(buffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
          },
        })
      }

      // app://app/... or app://-/... -> serve static SPA from .output/public
      if (url.hostname === 'app' || url.hostname === '-') {
        let decodedPath: string
        try {
          decodedPath = decodeURIComponent(url.pathname)
        } catch {
          return new Response('Pedido inválido', { status: 400 })
        }
        if (decodedPath.includes('\0')) {
          return new Response('Pedido inválido', { status: 400 })
        }
        const relPath = decodedPath.replace(/^\/+/, '') || 'index.html'
        const candidate = path.resolve(staticRoot, relPath)

        const safeCandidate =
          isPathInsideRoot(staticRoot, candidate) || candidate === staticRoot
            ? candidate
            : null

        if (!safeCandidate) {
          return new Response('Acesso negado', { status: 403 })
        }

        let targetFile = safeCandidate
        try {
          const stat = await fs.stat(targetFile)
          if (stat.isDirectory()) {
            targetFile = path.join(targetFile, 'index.html')
          }
        } catch {
          // SPA fallback only for extensionless routes
          if (!path.extname(relPath)) {
            targetFile = path.join(staticRoot, 'index.html')
          } else {
            return new Response('Não encontrado', { status: 404 })
          }
        }

        if (!isPathInsideRoot(staticRoot, targetFile)) {
          return new Response('Acesso negado', { status: 403 })
        }

        const realTarget = await assertRealPathInsideRoot(staticRoot, targetFile)
        const data = await fs.readFile(realTarget)
        const mimeType = getMimeType(realTarget)
        const headers: Record<string, string> = {
          'Content-Type': mimeType,
          'X-Content-Type-Options': 'nosniff',
        }
        if (relPath.startsWith('_nuxt/')) {
          headers['Cache-Control'] = 'public, max-age=31536000, immutable'
        }
        if (mimeType.startsWith('text/html')) {
          headers['Content-Security-Policy'] =
            "default-src 'self'; frame-src app://doc; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'"
        }
        return new Response(data, {
          status: 200,
          headers,
        })
      }

      return new Response('Host inválido', { status: 400 })
    } catch {
      return new Response('Erro ao carregar recurso', { status: 500 })
    }
  })
}

function isAllowedNavigation(targetUrl: string): boolean {
  return isAllowedIpcSenderUrl(targetUrl)
}

function createMainWindow(initialDark: boolean): BrowserWindow {
  const preloadPath = path.resolve(__dirname, '../preload/index.cjs')
  const iconPath = path.resolve(app.getAppPath(), 'public', 'logo', 'logotipo.png')

  const workArea = screen.getPrimaryDisplay().workAreaSize
  const initialWidth = Math.min(1280, Math.max(380, Math.round(workArea.width * 0.85)))
  const initialHeight = Math.min(820, Math.max(480, Math.round(workArea.height * 0.88)))

  const win = new BrowserWindow({
    width: initialWidth,
    height: initialHeight,
    minWidth: 380,
    minHeight: 480,
    show: false,
    title: '',
    ...(existsSync(iconPath) ? { icon: iconPath } : {}),
    backgroundColor: initialDark ? '#0A0A0A' : '#FFFFFF',
    autoHideMenuBar: true,
    ...(process.platform === 'win32'
      ? {
          titleBarStyle: 'hidden' as const,
          titleBarOverlay: {
            color: initialDark ? '#141414' : '#F5F5F5',
            symbolColor: initialDark ? '#FAFAFA' : '#0A0A0A',
            height: 36,
          },
        }
      : {}),
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  })

  win.on('page-title-updated', (event) => {
    event.preventDefault()
  })
  // Remove native menu bar (File, Edit, View, Window)
  win.removeMenu()

  // Block unauthorized external navigation and popups
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', (event, url) => {
    if (!isAllowedNavigation(url)) {
      event.preventDefault()
    }
  })
  win.webContents.on('will-redirect', (event, url) => {
    if (!isAllowedNavigation(url)) {
      event.preventDefault()
    }
  })

  win.once('ready-to-show', () => {
    if (workArea.width >= 2000) {
      win.setSize(
        Math.min(1440, Math.round(workArea.width * 0.72)),
        Math.min(920, Math.round(workArea.height * 0.85))
      )
      win.center()
      win.show()
    } else {
      win.maximize()
      win.show()
    }
  })

  win.on('closed', () => {
    mainWindow = null
  })

  const devUrl = process.env.NUXT_DEV_URL
  if (devUrl) {
    void win.loadURL(devUrl)
  } else {
    void win.loadURL('app://app/')
  }

  return win
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null)
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false)
  })
  session.defaultSession.setPermissionCheckHandler(() => false)
  const userDataPath = app.getPath('userData')
  const appConfig = await readAppConfig(userDataPath)
  let store = new VaultStore(appConfig.vaultRoot)
  try {
    await store.init()
  } catch {
    console.warn('[main] Cofre configurado indisponível; a usar pasta por defeito.')
    store = new VaultStore(getDefaultVaultRoot(userDataPath))
    await store.init()
  }

  registerAppProtocol(store)
  registerIpcHandlers(store, () => mainWindow, userDataPath)

  const settings = await store.readSettings()
  const initialDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' && nativeTheme.shouldUseDarkColors)

  mainWindow = createMainWindow(initialDark)

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      const latestSettings = await store.readSettings()
      const dark =
        latestSettings.theme === 'dark' ||
        (latestSettings.theme === 'system' && nativeTheme.shouldUseDarkColors)
      mainWindow = createMainWindow(dark)
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
