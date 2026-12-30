<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { AppLanguage, FolderNode } from '#shared/types'

const route = useRoute()
const router = useRouter()
const { t, language, languageOptions, setLanguage, intlLocale, months } = useI18n()
const { isDark, toggleTheme, setThemeWithTransition } = useTheme()
const { profile, displayName, avatarSrc, initials } = useProfile()
const {
  documents,
  folders,
  selectedDocId,
  openSearch,
  contactModalOpen,
  appVersion,
  updateStatus,
  selectFilesAndAnalyze,
  analyzePaths,
  moveDoc,
  openVaultFolder,
  checkForUpdates,
  installUpdate,
  openDialog
} = useVault()

const sidebarOpen = ref(true)
const titlebarMenuOpen = ref(false)
const expandedYears = ref<Record<string, boolean>>({})
const dropTargetPath = ref<string | null>(null)
const isWindowDraggingFiles = ref(false)
let dragDepth = 0
let narrowMediaQuery: MediaQueryList | null = null

function onNarrowViewportChange(event: MediaQueryListEvent): void {
  if (event.matches) {
    sidebarOpen.value = false
  }
}

function onGlobalKeydown(event: KeyboardEvent): void {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openSearch.value = !openSearch.value
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
  narrowMediaQuery = window.matchMedia('(max-width: 991px)')
  if (narrowMediaQuery.matches) {
    sidebarOpen.value = false
  }
  narrowMediaQuery.addEventListener('change', onNarrowViewportChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
  narrowMediaQuery?.removeEventListener('change', onNarrowViewportChange)
  narrowMediaQuery = null
})

const yearFolders = computed<FolderNode[]>(() =>
  folders.value
    .filter((f) => f.kind === 'year')
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || b.name.localeCompare(a.name))
)

const customFolders = computed<FolderNode[]>(() =>
  folders.value
    .filter((f) => f.kind === 'custom')
    .sort((a, b) => a.name.localeCompare(b.name, intlLocale.value))
)

watch(
  yearFolders,
  (list) => {
    for (const folder of list) {
      if (expandedYears.value[folder.path] === undefined) {
        expandedYears.value[folder.path] = false
      }
    }
  },
  { immediate: true }
)

const monthsByYearMap = computed<Map<string, Array<{ month: number; name: string; count: number }>>>(() => {
  const countsByPath = new Map<string, Map<number, number>>()
  const pathByYear = new Map<number, string>()
  for (const year of yearFolders.value) {
    countsByPath.set(year.path, new Map())
    if (year.year !== undefined) {
      pathByYear.set(year.year, year.path)
    }
  }

  const increment = (yearPath: string, month: number) => {
    const counts = countsByPath.get(yearPath)
    if (!counts) return
    counts.set(month, (counts.get(month) ?? 0) + 1)
  }

  for (const doc of documents.value) {
    if (doc.month < 1 || doc.month > 12) continue
    const yearNumPath = pathByYear.get(doc.year)
    const slashIdx = doc.folderPath.indexOf('/')
    const rootFolder = slashIdx >= 0 ? doc.folderPath.slice(0, slashIdx) : doc.folderPath
    const folderYearPath = countsByPath.has(rootFolder) ? rootFolder : undefined

    if (yearNumPath) increment(yearNumPath, doc.month)
    if (folderYearPath && folderYearPath !== yearNumPath) increment(folderYearPath, doc.month)
  }

  const monthNames = months.value
  const result = new Map<string, Array<{ month: number; name: string; count: number }>>()
  for (const [yearPath, counts] of countsByPath.entries()) {
    const items = Array.from(counts.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([month, count]) => ({
        month,
        name: monthNames[month - 1] ?? String(month).padStart(2, '0'),
        count
      }))
    result.set(yearPath, items)
  }
  return result
})

function folderHref(folderPath: string): string {
  const encoded = folderPath
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/')
  return `/folders/${encoded}`
}

const decodedRoutePath = computed(() => decodeURIComponent(route.path))

function isRouteActive(path: string): boolean {
  return decodedRoutePath.value === decodeURIComponent(path)
}

function toggleYear(path: string): void {
  expandedYears.value[path] = !expandedYears.value[path]
}

const folderMenuMap = computed<Map<string, DropdownMenuItem[][]>>(() => {
  const map = new Map<string, DropdownMenuItem[][]>()
  for (const folder of [...yearFolders.value, ...customFolders.value]) {
    map.set(folder.path, [
      [
        {
          label: t('docList.rename'),
          icon: 'i-lucide-pencil',
          onSelect: () => {
            openDialog({ type: 'rename-folder', folder })
          }
        },
        {
          label: t('docList.delete'),
          icon: 'i-lucide-trash-2',
          onSelect: () => {
            openDialog({ type: 'delete-folder', folder })
          }
        }
      ]
    ])
  }
  return map
})

const collapsedFoldersMenuItems = computed<DropdownMenuItem[][]>(() => {
  const folderItems: DropdownMenuItem[] = [...yearFolders.value, ...customFolders.value].map((folder) => ({
    label: folder.name,
    icon: 'i-lucide-folder',
    onSelect: () => {
      void router.push(folderHref(folder.path))
    }
  }))

  return [
    folderItems.length > 0
      ? folderItems
      : [{ label: t('nav.noFolders'), disabled: true }],
    [
      {
        label: t('nav.createFolder'),
        icon: 'i-lucide-folder-plus',
        onSelect: () => {
          openDialog({ type: 'create-folder' })
        }
      }
    ]
  ]
})

const isCheckingUpdates = computed(() => updateStatus.value.state === 'checking')

const titlebarMenuItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: t('nav.openVaultFolder'),
      icon: 'i-lucide-folder-open',
      onSelect: () => {
        void openVaultFolder()
      }
    },
    {
      label: t('nav.contact'),
      icon: 'i-lucide-mail',
      onSelect: () => {
        contactModalOpen.value = true
      }
    }
  ],
  [
    {
      type: 'label',
      label: t('nav.version', { version: appVersion.value })
    },
    {
      label: isCheckingUpdates.value ? t('nav.checkingForUpdates') : t('nav.checkForUpdates'),
      icon: isCheckingUpdates.value ? 'i-lucide-loader-circle' : 'i-lucide-refresh-cw',
      slot: 'check-updates',
      onSelect: (e: Event) => {
        e.preventDefault()
        if (isCheckingUpdates.value) return
        void checkForUpdates(true).finally(() => {
          titlebarMenuOpen.value = false
        })
      }
    }
  ]
])

function onFolderDragOver(event: DragEvent, folderPath: string): void {
  event.preventDefault()
  dropTargetPath.value = folderPath
}

function onFolderDragLeave(folderPath: string): void {
  if (dropTargetPath.value === folderPath) {
    dropTargetPath.value = null
  }
}

async function onFolderDrop(event: DragEvent, folderPath: string): Promise<void> {
  event.preventDefault()
  dropTargetPath.value = null
  const dt = event.dataTransfer
  if (!dt) return

  const docId = dt.getData('application/x-doc-id')
  if (docId) {
    await moveDoc(docId, folderPath, true)
    return
  }

  const paths = extractPdfPaths(dt.files)
  if (paths.length) {
    await analyzePaths(paths, 'drag-drop')
  }
}

function extractPdfPaths(fileList: FileList): string[] {
  const paths: string[] = []
  for (const file of Array.from(fileList)) {
    if (!file.name.toLowerCase().endsWith('.pdf')) continue
    const filePath = getFilePathFromDrop(file)
    if (filePath) paths.push(filePath)
  }
  return paths
}

function onWindowDragEnter(event: DragEvent): void {
  if (!event.dataTransfer?.types.includes('Files')) return
  dragDepth += 1
  isWindowDraggingFiles.value = true
}

function onWindowDragOver(event: DragEvent): void {
  if (!event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
}

function onWindowDragLeave(event: DragEvent): void {
  if (!event.dataTransfer?.types.includes('Files')) return
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) {
    isWindowDraggingFiles.value = false
  }
}

async function onWindowDrop(event: DragEvent): Promise<void> {
  if (!event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  dragDepth = 0
  isWindowDraggingFiles.value = false
  const paths = extractPdfPaths(event.dataTransfer.files)
  if (paths.length) {
    await analyzePaths(paths, 'drag-drop')
  }
}

function formatMonthLabel(month?: number): string {
  if (!month || month < 1 || month > 12) return ''
  return String(month).padStart(2, '0')
}

const searchGroups = computed(() => {
  if (!openSearch.value) return []

  const actionItems = [
    {
      id: 'action-import',
      label: t('search.importPdfs'),
      description: t('search.importPdfsDesc'),
      icon: 'i-lucide-upload',
      onSelect: () => {
        void selectFilesAndAnalyze()
      }
    },
    {
      id: 'action-create-folder',
      label: t('search.createFolder'),
      description: t('search.createFolderDesc'),
      icon: 'i-lucide-folder-plus',
      onSelect: () => {
        openDialog({ type: 'create-folder' })
      }
    },
    {
      id: 'action-theme',
      label: t('search.toggleTheme'),
      description: isDark.value ? t('search.switchToLight') : t('search.switchToDark'),
      icon: isDark.value ? 'i-lucide-sun' : 'i-lucide-moon',
      onSelect: () => {
        toggleTheme()
      }
    }
  ]

  const docItems = documents.value.map((doc) => ({
    id: `doc-${doc.id}`,
    label: doc.fileName,
    description: `${doc.year}/${formatMonthLabel(doc.month)} · ${doc.docType} · ${doc.folderPath}`,
    suffix: doc.entity || doc.docType,
    icon: 'i-lucide-file-text',
    onSelect: () => {
      selectedDocId.value = doc.id
      const target = doc.folderPath ? folderHref(doc.folderPath) : '/'
      void router.push(target)
    }
  }))

  const folderItems = [...yearFolders.value, ...customFolders.value].map((folder) => ({
    id: `folder-${folder.path}`,
    label: folder.name,
    description: folder.path,
    suffix: `${folder.count}`,
    icon: 'i-lucide-folder',
    onSelect: () => {
      void router.push(folderHref(folder.path))
    }
  }))

  return [
    { id: 'actions', label: t('search.actionsGroup'), items: actionItems },
    ...(docItems.length ? [{ id: 'documents', label: t('search.documentsGroup'), items: docItems }] : []),
    ...(folderItems.length ? [{ id: 'folders', label: t('search.foldersGroup'), items: folderItems }] : [])
  ]
})

const userMenuItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      type: 'label',
      label: displayName.value,
      avatar: {
        src: avatarSrc.value,
        text: initials.value
      }
    },
    {
      label: t('nav.profile'),
      icon: 'i-lucide-user',
      onSelect: () => {
        void router.push('/profile')
      }
    },
    {
      label: t('nav.appearance'),
      icon: 'i-lucide-sun-moon',
      children: [
        {
          label: t('nav.light'),
          icon: 'i-lucide-sun',
          type: 'checkbox',
          checked: !isDark.value,
          onSelect: (e: Event) => { setThemeWithTransition('light', e) }
        },
        {
          label: t('nav.dark'),
          icon: 'i-lucide-moon',
          type: 'checkbox',
          checked: isDark.value,
          onSelect: (e: Event) => { setThemeWithTransition('dark', e) }
        }
      ]
    },
    {
      label: t('profile.languageLabel'),
      icon: 'i-lucide-globe',
      children: languageOptions.map((opt) => ({
        label: opt.label,
        type: 'checkbox',
        checked: language.value === opt.code,
        onSelect: () => { setLanguage(opt.code, true) }
      }))
    }
  ]
])

function resolveLangCode(label?: string): AppLanguage | null {
  const code = label?.toLowerCase()
  const match = languageOptions.find((opt) => opt.code === code)
  return match ? match.code : null
}
</script>

<template>
  <div
    class="flex flex-col h-screen overflow-hidden"
    @dragenter="onWindowDragEnter"
    @dragover="onWindowDragOver"
    @dragleave="onWindowDragLeave"
    @drop="onWindowDrop"
  >
    <a href="#main-content" class="skip-link">
      {{ t('nav.skipToContent') }}
    </a>

    <!-- Custom titlebar (Windows overlay) -->
    <header class="app-titlebar">
      <div class="titlebar-left">
        <UDropdownMenu
          v-model:open="titlebarMenuOpen"
          :items="titlebarMenuItems"
          :content="{ align: 'start', sideOffset: 4 }"
          :ui="{ separator: 'hidden', content: 'divide-y-0' }"
        >
          <button
            type="button"
            class="titlebar-menu-btn"
            :aria-label="t('nav.appMenu')"
          >
            <img src="/logo/logotipo.svg" class="h-4 w-4 shrink-0 object-contain" alt="">
            <UIcon name="i-lucide-chevron-down" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>

          <template #check-updates>
            <span class="flex items-center gap-2">
              <UIcon
                :name="isCheckingUpdates ? 'i-lucide-loader-circle' : 'i-lucide-refresh-cw'"
                class="h-4 w-4 shrink-0"
                :class="{ 'animate-spin': isCheckingUpdates }"
                aria-hidden="true"
              />
              <span>{{ isCheckingUpdates ? t('nav.checkingForUpdates') : t('nav.checkForUpdates') }}</span>
            </span>
          </template>
        </UDropdownMenu>
      </div>

      <div class="titlebar-right">
        <button
          v-if="updateStatus.state === 'available'"
          type="button"
          class="titlebar-update-btn"
          @click="installUpdate"
        >
          <UIcon name="i-lucide-download" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{{ t('nav.update') }}</span>
        </button>
      </div>
    </header>

    <div class="app-shell">
      <USidebar
        v-model:open="sidebarOpen"
        collapsible="icon"
        variant="sidebar"
        breakpoint="sm"
        class="sidebar-always-visible bg-[var(--bg-surface)]"
        :ui="{
          root: 'border-0',
          container: 'border-0',
          inner: 'divide-y-0 divide-transparent',
          header: 'px-3 pt-4 pb-2 border-0',
          body: 'px-2.5 py-2 border-0',
          footer: 'px-2.5 py-2.5 border-0'
        }"
      >
        <template #header="{ state }">
          <div
            v-if="state === 'expanded'"
            class="flex w-full flex-col gap-3"
          >
            <div class="relative flex w-full items-center justify-center">
              <NuxtLink
                to="/"
                class="flex items-center justify-center rounded-[var(--radius-control)] p-1 no-underline"
                :aria-label="t('nav.home')"
                :title="t('nav.home')"
              >
                <img
                  :src="avatarSrc"
                  :alt="t('nav.logoAlt')"
                  class="h-10 w-10 shrink-0"
                  :class="profile.avatarDataUrl ? 'rounded-full object-cover' : 'object-contain'"
                >
              </NuxtLink>
              <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-panel-left-close"
                :aria-label="t('nav.collapseSidebar')"
                :title="t('nav.collapseSidebar')"
                class="absolute right-0"
                @click="sidebarOpen = false"
              />
            </div>

            <button
              type="button"
              class="flex w-full items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              :aria-label="t('nav.searchAria')"
              @click="openSearch = true"
            >
              <span class="flex items-center gap-2 min-w-0">
                <UIcon name="i-lucide-search" class="h-4 w-4 shrink-0" aria-hidden="true" />
                <span class="truncate">{{ t('nav.searchPlaceholder') }}</span>
              </span>
              <kbd class="inline-flex shrink-0 items-center rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div
            v-else
            class="flex w-full flex-col items-center gap-2"
          >
            <NuxtLink
              to="/"
              class="mx-auto flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] no-underline"
              :aria-label="t('nav.home')"
              :title="t('nav.home')"
            >
              <img
                :src="avatarSrc"
                :alt="t('nav.logoAlt')"
                class="h-8 w-8 shrink-0"
                :class="profile.avatarDataUrl ? 'rounded-full object-cover' : 'object-contain'"
              >
            </NuxtLink>
            <UTooltip :text="t('nav.expandSidebar')" :content="{ side: 'right', sideOffset: 8 }" :delay-duration="150">
              <button
                type="button"
                class="mx-auto flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                :aria-label="t('nav.expandSidebar')"
                @click="sidebarOpen = true"
              >
                <UIcon name="i-lucide-panel-left-open" class="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </UTooltip>
            <UTooltip :text="t('nav.search')" :content="{ side: 'right', sideOffset: 8 }" :delay-duration="150">
              <button
                type="button"
                class="mx-auto flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                :aria-label="t('nav.searchAria')"
                @click="openSearch = true"
              >
                <UIcon name="i-lucide-search" class="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </UTooltip>
          </div>
        </template>

        <template #default="{ state }">
          <nav :aria-label="t('nav.mainAria')" class="flex flex-col gap-4">
            <!-- Main section -->
            <div class="flex flex-col gap-1">
              <UTooltip
                v-if="state === 'collapsed'"
                :text="t('nav.dashboard')"
                :content="{ side: 'right', sideOffset: 8 }"
                :delay-duration="150"
              >
                <NuxtLink
                  to="/"
                  class="mx-auto flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] no-underline"
                  :class="
                    isRouteActive('/')
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  "
                  :aria-label="t('nav.dashboard')"
                >
                  <UIcon name="i-lucide-layout-dashboard" class="h-4 w-4 shrink-0" aria-hidden="true" />
                </NuxtLink>
              </UTooltip>
              <NuxtLink
                v-else
                to="/"
                class="flex items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-sm no-underline"
                :class="
                  isRouteActive('/')
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)] font-medium'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                "
              >
                <UIcon name="i-lucide-layout-dashboard" class="h-4 w-4 shrink-0" aria-hidden="true" />
                <span class="truncate">{{ t('nav.dashboard') }}</span>
              </NuxtLink>

              <UDropdownMenu
                v-if="state === 'collapsed'"
                :items="collapsedFoldersMenuItems"
                :content="{ side: 'right', align: 'start', sideOffset: 8 }"
                :ui="{ separator: 'hidden' }"
              >
                <UTooltip
                  :text="t('nav.folders')"
                  :content="{ side: 'right', sideOffset: 8 }"
                  :delay-duration="150"
                >
                  <button
                    type="button"
                    class="mx-auto flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)]"
                    :class="
                      route.path.startsWith('/folders')
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                    "
                    :aria-label="t('nav.folders')"
                  >
                    <UIcon name="i-lucide-folder" class="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </UTooltip>
              </UDropdownMenu>
            </div>

            <!-- Unified section: Folders (Years + Custom) -->
            <div v-if="state === 'expanded'" class="flex flex-col gap-1">
              <div class="flex items-center justify-between px-2.5">
                <p class="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  <UIcon name="i-lucide-folder" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{{ t('nav.folders') }}</span>
                </p>
                <UButton
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  icon="i-lucide-plus"
                  :aria-label="t('nav.createFolder')"
                  @click="openDialog({ type: 'create-folder' })"
                />
              </div>

              <div v-if="yearFolders.length === 0 && customFolders.length === 0" class="px-2.5 py-1.5 text-xs text-[var(--text-muted)]">
                {{ t('nav.noFolders') }}
              </div>

              <!-- Year folders (descending) -->
              <div v-for="year in yearFolders" :key="year.path" class="flex flex-col gap-0.5">
                <div
                  class="folder-row group flex items-center justify-between rounded-[var(--radius-control)] px-1.5 py-1 text-sm"
                  :class="[
                    dropTargetPath === year.path
                      ? 'dropzone-active'
                      : isRouteActive(folderHref(year.path))
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)] font-medium'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  ]"
                  @dragover="onFolderDragOver($event, year.path)"
                  @dragleave="onFolderDragLeave(year.path)"
                  @drop="onFolderDrop($event, year.path)"
                >
                  <div class="flex flex-1 items-center min-w-0">
                    <button
                      type="button"
                      class="inline-flex h-6 w-5 shrink-0 items-center justify-center rounded"
                      :class="isRouteActive(folderHref(year.path)) ? 'text-[var(--accent-fg)]' : 'text-[var(--text-secondary)]'"
                      :aria-expanded="Boolean(expandedYears[year.path])"
                      :aria-label="t('nav.expandOrCollapse', { name: year.name })"
                      @click.stop="toggleYear(year.path)"
                    >
                      <UIcon
                        :name="expandedYears[year.path] ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
                        class="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                    <NuxtLink
                      :to="folderHref(year.path)"
                      class="flex flex-1 items-center gap-1.5 truncate font-medium tabular-nums no-underline py-0.5"
                      :class="isRouteActive(folderHref(year.path)) ? 'text-[var(--accent-fg)]' : 'text-[var(--text-primary)]'"
                    >
                      <UIcon name="i-lucide-folder" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span class="truncate">{{ year.name }}</span>
                    </NuxtLink>
                  </div>

                  <div class="folder-row-actions relative flex items-center justify-end shrink-0 w-7 h-6">
                    <UDropdownMenu
                      :items="folderMenuMap.get(year.path)"
                      :content="{ align: 'end', sideOffset: 4 }"
                      :ui="{ separator: 'hidden' }"
                    >
                      <button
                        type="button"
                        class="folder-menu-btn absolute inset-0 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100"
                        :class="isRouteActive(folderHref(year.path)) ? 'text-[var(--accent-fg)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                        :aria-label="t('nav.folderActions', { name: year.name })"
                        @click.stop
                      >
                        <UIcon name="i-lucide-ellipsis" class="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </UDropdownMenu>
                  </div>
                </div>

                <!-- Months with documents in this year -->
                <div
                  v-if="expandedYears[year.path] && (monthsByYearMap.get(year.path)?.length ?? 0) > 0"
                  class="ml-5 flex flex-col gap-0.5 pl-1"
                >
                  <NuxtLink
                    v-for="m in (monthsByYearMap.get(year.path) ?? [])"
                    :key="`${year.path}-${m.month}`"
                    :to="folderHref(year.path)"
                    class="flex items-center gap-2 rounded-[var(--radius-control)] px-2 py-1 text-sm no-underline text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  >
                    <span class="truncate">{{ m.name }}</span>
                  </NuxtLink>
                </div>
              </div>

              <!-- Custom folders (alphabetical) -->
              <div
                v-for="folder in customFolders"
                :key="folder.path"
                class="folder-row group flex items-center justify-between rounded-[var(--radius-control)] px-2 py-1 text-sm"
                :class="[
                  dropTargetPath === folder.path
                    ? 'dropzone-active'
                    : isRouteActive(folderHref(folder.path))
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-fg)] font-medium'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                ]"
                @dragover="onFolderDragOver($event, folder.path)"
                @dragleave="onFolderDragLeave(folder.path)"
                @drop="onFolderDrop($event, folder.path)"
              >
                <NuxtLink
                  :to="folderHref(folder.path)"
                  class="flex flex-1 items-center gap-2 min-w-0 py-0.5 no-underline text-inherit"
                >
                  <UIcon name="i-lucide-folder" class="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span class="truncate">{{ folder.name }}</span>
                </NuxtLink>

                <div class="folder-row-actions relative flex items-center justify-end shrink-0 w-7 h-6">
                  <UDropdownMenu
                    :items="folderMenuMap.get(folder.path)"
                    :content="{ align: 'end', sideOffset: 4 }"
                    :ui="{ separator: 'hidden' }"
                  >
                    <button
                      type="button"
                      class="folder-menu-btn absolute inset-0 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100"
                      :class="isRouteActive(folderHref(folder.path)) ? 'text-[var(--accent-fg)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                      :aria-label="t('nav.folderActions', { name: folder.name })"
                      @click.stop
                    >
                      <UIcon name="i-lucide-ellipsis" class="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </UDropdownMenu>
                </div>
              </div>
            </div>
          </nav>
        </template>

        <template #footer="{ state }">
          <UDropdownMenu
            :items="userMenuItems"
            :content="{ side: 'top', align: state === 'collapsed' ? 'center' : 'start', sideOffset: 8 }"
            :ui="{ content: 'w-56', separator: 'hidden' }"
          >
            <button
              type="button"
              class="flex w-full items-center gap-2.5 rounded-[var(--radius-control)] px-2 py-2 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              :class="state === 'collapsed' ? 'justify-center px-1' : 'justify-between'"
              :aria-label="t('nav.accountMenu', { name: displayName })"
            >
              <span class="flex items-center gap-2.5 min-w-0">
                <UAvatar
                  :src="avatarSrc"
                  :text="initials"
                  size="sm"
                  class="shrink-0"
                />
                <span v-if="state === 'expanded'" class="truncate font-medium">
                  {{ displayName }}
                </span>
              </span>
              <UIcon
                v-if="state === 'expanded'"
                name="i-lucide-chevrons-up-down"
                class="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                aria-hidden="true"
              />
            </button>

            <template #item-leading="{ item }">
              <FlagIcon v-if="resolveLangCode(item.label)" :code="resolveLangCode(item.label)!" />
              <UAvatar v-else-if="item.avatar" v-bind="item.avatar" size="2xs" class="shrink-0" />
              <UIcon v-else-if="item.icon" :name="item.icon" class="size-4 shrink-0" aria-hidden="true" />
            </template>
          </UDropdownMenu>
        </template>
      </USidebar>

      <div class="app-content-column">
        <main id="main-content" tabindex="-1" class="app-main">
          <div class="app-main-inner">
            <slot />
          </div>
        </main>
      </div>
    </div>

    <!-- Global drag & drop overlay for external PDF files -->
    <div
      v-if="isWindowDraggingFiles"
      class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-canvas)]/85 p-6"
      role="status"
      aria-live="polite"
    >
      <div
        class="dropzone-active flex max-w-md flex-col items-center gap-3 rounded-[var(--radius-modal)] bg-[var(--bg-elevated)] px-8 py-10 text-center"
      >
        <UIcon name="i-lucide-file-up" class="h-8 w-8 text-[var(--text-primary)]" aria-hidden="true" />
        <p class="text-base font-semibold text-[var(--text-primary)]">
          {{ t('drop.title') }}
        </p>
        <p class="text-sm text-[var(--text-secondary)]">
          {{ t('drop.subtitle') }}
        </p>
      </div>
    </div>

    <UModal
      v-model:open="openSearch"
      :title="t('nav.searchModalTitle')"
      :description="t('nav.searchModalDesc')"
      :ui="{ content: 'max-w-xl w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] p-0 overflow-hidden flex flex-col divide-y-0' }"
    >
      <template #content>
        <UCommandPalette
          :groups="searchGroups"
          :placeholder="t('nav.searchInputPlaceholder')"
          :ui="{ root: 'divide-y-0', content: 'divide-y-0' }"
          close
          @update:model-value="openSearch = false"
          @update:open="openSearch = $event"
        />
      </template>
    </UModal>

    <OnboardingModal />
    <ImportModal />
    <DocumentDialogs />
    <ContactModal />
  </div>
</template>
