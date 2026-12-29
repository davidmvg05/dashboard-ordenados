<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { FolderNode } from '#shared/types'

const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const route = useRoute()
const router = useRouter()
const { isDark, toggleTheme, setTheme } = useTheme()
const { displayName, avatarSrc, initials } = useProfile()
const {
  documents,
  folders,
  selectedDocId,
  openSearch,
  selectFilesAndAnalyze,
  analyzePaths,
  moveDoc,
  openVaultFolder,
  openDialog
} = useVault()

const sidebarOpen = ref(true)
const expandedYears = ref<Record<string, boolean>>({})
const dropTargetPath = ref<string | null>(null)
const isWindowDraggingFiles = ref(false)
let dragDepth = 0

function onGlobalKeydown(event: KeyboardEvent): void {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openSearch.value = !openSearch.value
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
  if (window.matchMedia('(max-width: 991px)').matches) {
    sidebarOpen.value = false
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})

const yearFolders = computed<FolderNode[]>(() =>
  folders.value
    .filter((f) => f.kind === 'year')
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || b.name.localeCompare(a.name))
)

const customFolders = computed<FolderNode[]>(() =>
  folders.value
    .filter((f) => f.kind === 'custom')
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-PT'))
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
  const result = new Map<string, Array<{ month: number; name: string; count: number }>>()
  for (const year of yearFolders.value) {
    const counts = new Map<number, number>()
    for (const doc of documents.value) {
      const matchesYear =
        doc.year === year.year ||
        doc.folderPath === year.path ||
        doc.folderPath.startsWith(`${year.path}/`)
      if (!matchesYear) continue
      if (doc.month >= 1 && doc.month <= 12) {
        counts.set(doc.month, (counts.get(doc.month) ?? 0) + 1)
      }
    }
    const items = Array.from(counts.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([month, count]) => ({
        month,
        name: MONTHS_PT[month - 1] ?? String(month).padStart(2, '0'),
        count
      }))
    result.set(year.path, items)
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

function isRouteActive(path: string): boolean {
  return decodeURIComponent(route.path) === decodeURIComponent(path)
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
          label: 'Editar nome',
          icon: 'i-lucide-pencil',
          onSelect: () => {
            openDialog({ type: 'rename-folder', folder })
          }
        },
        {
          label: 'Eliminar',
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
    suffix: String(folder.count),
    icon: 'i-lucide-folder',
    onSelect: () => {
      void router.push(folderHref(folder.path))
    }
  }))

  return [
    folderItems.length > 0
      ? folderItems
      : [{ label: 'Nenhuma pasta criada', disabled: true }],
    [
      {
        label: 'Criar nova pasta',
        icon: 'i-lucide-folder-plus',
        onSelect: () => {
          openDialog({ type: 'create-folder' })
        }
      }
    ]
  ]
})

const titlebarMenuItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: 'Abrir pasta dos vencimentos',
      icon: 'i-lucide-folder-open',
      onSelect: () => {
        void openVaultFolder()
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
      label: 'Importar PDFs',
      description: 'Selecionar e analisar folhas de ordenado',
      icon: 'i-lucide-upload',
      onSelect: () => {
        void selectFilesAndAnalyze()
      }
    },
    {
      id: 'action-create-folder',
      label: 'Criar pasta',
      description: 'Adicionar nova pasta personalizada ao cofre',
      icon: 'i-lucide-folder-plus',
      onSelect: () => {
        openDialog({ type: 'create-folder' })
      }
    },
    {
      id: 'action-theme',
      label: 'Alternar tema',
      description: isDark.value ? 'Mudar para modo claro' : 'Mudar para modo escuro',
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
    { id: 'actions', label: 'Ações rápidas', items: actionItems },
    ...(docItems.length ? [{ id: 'documents', label: 'Folhas', items: docItems }] : []),
    ...(folderItems.length ? [{ id: 'folders', label: 'Pastas', items: folderItems }] : [])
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
      label: 'Perfil',
      icon: 'i-lucide-user',
      onSelect: () => {
        void router.push('/profile')
      }
    },
    {
      label: 'Aspeto',
      icon: 'i-lucide-sun-moon',
      children: [
        {
          label: 'Claro',
          icon: 'i-lucide-sun',
          type: 'checkbox',
          checked: !isDark.value,
          onSelect: () => { void setTheme('light') }
        },
        {
          label: 'Escuro',
          icon: 'i-lucide-moon',
          type: 'checkbox',
          checked: isDark.value,
          onSelect: () => { void setTheme('dark') }
        }
      ]
    }
  ]
])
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
      Saltar para o conteúdo principal
    </a>

    <!-- Barra de título personalizada (Windows overlay) -->
    <header class="app-titlebar">
      <div class="titlebar-left">
        <UDropdownMenu
          :items="titlebarMenuItems"
          :content="{ align: 'start', sideOffset: 4 }"
          :ui="{ separator: 'hidden' }"
        >
          <button
            type="button"
            class="titlebar-menu-btn"
            aria-label="Menu da aplicação"
          >
            <img src="/logo/logotipo.svg" class="h-4 w-4 shrink-0 object-contain" alt="">
            <UIcon name="i-lucide-chevron-down" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </UDropdownMenu>
      </div>
    </header>

    <div class="app-shell">
      <USidebar
        v-model:open="sidebarOpen"
        collapsible="icon"
        variant="sidebar"
        breakpoint="sm"
        mode="slideover"
        class="sidebar-always-visible bg-[var(--bg-surface)]"
        :ui="{
          root: 'border-0',
          container: 'border-0',
          header: 'px-3 pt-4 pb-2 border-0',
          body: 'px-2.5 py-2',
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
                aria-label="Início"
                title="Início"
              >
                <img
                  src="/logo/logotipo.svg"
                  alt="Logotipo"
                  class="h-10 w-10 shrink-0 object-contain"
                >
              </NuxtLink>
              <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-panel-left-close"
                aria-label="Recolher barra lateral"
                title="Recolher barra lateral"
                class="absolute right-0"
                @click="sidebarOpen = false"
              />
            </div>

            <button
              type="button"
              class="flex w-full items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              aria-label="Pesquisar folhas, pastas e ações (Ctrl+K)"
              @click="openSearch = true"
            >
              <span class="flex items-center gap-2 min-w-0">
                <UIcon name="i-lucide-search" class="h-4 w-4 shrink-0" aria-hidden="true" />
                <span class="truncate">Pesquisar…</span>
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
              aria-label="Início"
              title="Início"
            >
              <img
                src="/logo/logotipo.svg"
                alt="Logotipo"
                class="h-8 w-8 shrink-0 object-contain"
              >
            </NuxtLink>
            <UTooltip text="Expandir barra lateral" :content="{ side: 'right', sideOffset: 8 }" :delay-duration="150">
              <button
                type="button"
                class="mx-auto flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                aria-label="Expandir barra lateral"
                @click="sidebarOpen = true"
              >
                <UIcon name="i-lucide-panel-left-open" class="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </UTooltip>
            <UTooltip text="Pesquisar" :content="{ side: 'right', sideOffset: 8 }" :delay-duration="150">
              <button
                type="button"
                class="mx-auto flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                aria-label="Pesquisar (Ctrl+K)"
                @click="openSearch = true"
              >
                <UIcon name="i-lucide-search" class="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </UTooltip>
          </div>
        </template>

        <template #default="{ state }">
          <nav aria-label="Navegação principal" class="flex flex-col gap-4">
            <!-- Secção Principal -->
            <div class="flex flex-col gap-1">
              <UTooltip
                v-if="state === 'collapsed'"
                text="Painel"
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
                  aria-label="Painel"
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
                <span class="truncate">Painel</span>
              </NuxtLink>

              <UDropdownMenu
                v-if="state === 'collapsed'"
                :items="collapsedFoldersMenuItems"
                :content="{ side: 'right', align: 'start', sideOffset: 8 }"
                :ui="{ separator: 'hidden' }"
              >
                <UTooltip
                  text="Pastas"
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
                    aria-label="Pastas"
                  >
                    <UIcon name="i-lucide-folder" class="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </UTooltip>
              </UDropdownMenu>
            </div>

            <!-- Secção Unificada: PASTAS (Anos + Personalizadas) -->
            <div v-if="state === 'expanded'" class="flex flex-col gap-1">
              <div class="flex items-center justify-between px-2.5">
                <p class="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Pastas
                </p>
                <UButton
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  icon="i-lucide-plus"
                  aria-label="Criar nova pasta"
                  @click="openDialog({ type: 'create-folder' })"
                />
              </div>

              <div v-if="yearFolders.length === 0 && customFolders.length === 0" class="px-2.5 py-1.5 text-xs text-[var(--text-muted)]">
                Nenhuma pasta criada.
              </div>

              <!-- Pastas de Ano (descendente) -->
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
                      :aria-label="`Expandir ou recolher ${year.name}`"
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
                      class="flex-1 truncate font-medium tabular-nums no-underline py-0.5"
                      :class="isRouteActive(folderHref(year.path)) ? 'text-[var(--accent-fg)]' : 'text-[var(--text-primary)]'"
                    >
                      {{ year.name }}
                    </NuxtLink>
                  </div>

                  <div class="folder-row-actions relative flex items-center justify-end shrink-0 w-7 h-6">
                    <span
                      class="tabular-nums text-xs pr-1 transition-opacity group-hover:opacity-0 group-focus-within:opacity-0"
                      :class="isRouteActive(folderHref(year.path)) ? 'text-[var(--accent-fg)] opacity-85' : 'text-[var(--text-muted)]'"
                    >
                      {{ year.count }}
                    </span>
                    <UDropdownMenu
                      :items="folderMenuMap.get(year.path)"
                      :content="{ align: 'end', sideOffset: 4 }"
                      :ui="{ separator: 'hidden' }"
                    >
                      <button
                        type="button"
                        class="folder-menu-btn absolute inset-0 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100"
                        :class="isRouteActive(folderHref(year.path)) ? 'text-[var(--accent-fg)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                        :aria-label="`Ações para pasta ${year.name}`"
                        @click.stop
                      >
                        <UIcon name="i-lucide-ellipsis-vertical" class="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </UDropdownMenu>
                  </div>
                </div>

                <!-- Meses com documentos nesse ano -->
                <div
                  v-if="expandedYears[year.path] && (monthsByYearMap.get(year.path)?.length ?? 0) > 0"
                  class="ml-5 flex flex-col gap-0.5 pl-1"
                >
                  <NuxtLink
                    v-for="m in (monthsByYearMap.get(year.path) ?? [])"
                    :key="`${year.path}-${m.month}`"
                    :to="folderHref(year.path)"
                    class="flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-2 py-1 text-sm no-underline text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  >
                    <span class="truncate">{{ m.name }}</span>
                    <span class="tabular-nums text-xs opacity-80">{{ m.count }}</span>
                  </NuxtLink>
                </div>
              </div>

              <!-- Pastas Personalizadas (alfabética) -->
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
                  <span class="tabular-nums text-xs pr-1 opacity-80 transition-opacity group-hover:opacity-0 group-focus-within:opacity-0">
                    {{ folder.count }}
                  </span>
                  <UDropdownMenu
                    :items="folderMenuMap.get(folder.path)"
                    :content="{ align: 'end', sideOffset: 4 }"
                    :ui="{ separator: 'hidden' }"
                  >
                    <button
                      type="button"
                      class="folder-menu-btn absolute inset-0 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100"
                      :class="isRouteActive(folderHref(folder.path)) ? 'text-[var(--accent-fg)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                      :aria-label="`Ações para pasta ${folder.name}`"
                      @click.stop
                    >
                      <UIcon name="i-lucide-ellipsis-vertical" class="h-3.5 w-3.5" aria-hidden="true" />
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
              :aria-label="`Menu da conta: ${displayName}`"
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

    <!-- Overlay global de Drag & Drop para ficheiros PDF externos -->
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
          Largue os PDFs para importar
        </p>
        <p class="text-sm text-[var(--text-secondary)]">
          Os ficheiros serão analisados e organizados no cofre local.
        </p>
      </div>
    </div>

    <UModal
      v-model:open="openSearch"
      title="Pesquisar no cofre"
      description="Pesquise folhas de ordenado, anos, pastas ou ações rápidas."
      :ui="{ content: 'max-w-xl p-0 overflow-hidden' }"
    >
      <template #content>
        <UCommandPalette
          :groups="searchGroups"
          placeholder="Pesquisar folhas, pastas ou ações…"
          close
          @update:model-value="openSearch = false"
          @update:open="openSearch = $event"
        />
      </template>
    </UModal>

    <ImportModal />
    <DocumentDialogs />
  </div>
</template>
