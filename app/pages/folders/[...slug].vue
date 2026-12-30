<script setup lang="ts">
const route = useRoute()
const { t } = useI18n()

const {
  documents,
  selectFilesAndAnalyze
} = useVault()

const folderPath = computed(() => {
  const raw = route.params.slug
  const parts = Array.isArray(raw) ? raw : raw ? [raw] : []
  return parts.map((p) => decodeURIComponent(p)).join('/')
})

const breadcrumbs = computed(() => {
  const parts = folderPath.value.split('/').filter(Boolean)
  return parts.map((label, idx) => ({
    label,
    to: `/folders/${parts.slice(0, idx + 1).map((p) => encodeURIComponent(p)).join('/')}`
  }))
})

const folderTitle = computed(() => {
  const last = breadcrumbs.value[breadcrumbs.value.length - 1]
  return last ? last.label : folderPath.value || t('folders.defaultTitle')
})

const folderDocuments = computed(() => {
  const current = folderPath.value
  if (!current) return []
  return documents.value.filter(
    (doc) => doc.folderPath === current || doc.folderPath.startsWith(`${current}/`)
  )
})

const viewMode = ref<'list' | 'grid'>('list')
</script>

<template>
  <div class="page-shell">
    <!-- Semantic breadcrumb -->
    <nav :aria-label="t('folders.breadcrumbAria')" class="breadcrumb">
      <ol class="flex flex-wrap items-center gap-1.5 text-xs">
        <li>
          <NuxtLink to="/" class="breadcrumb-link">{{ t('nav.dashboard') }}</NuxtLink>
        </li>
        <li
          v-for="(crumb, index) in breadcrumbs"
          :key="crumb.to"
          class="flex items-center gap-1.5"
        >
          <UIcon name="i-lucide-chevron-right" class="size-3" style="color: var(--text-muted);" aria-hidden="true" />
          <span
            v-if="index === breadcrumbs.length - 1"
            aria-current="page"
            class="font-medium"
            style="color: var(--text-primary);"
          >
            {{ crumb.label }}
          </span>
          <NuxtLink v-else :to="crumb.to" class="breadcrumb-link">
            {{ crumb.label }}
          </NuxtLink>
        </li>
      </ol>
    </nav>

    <div class="page-header">
      <div class="flex-1 min-w-0">
        <h1 class="page-title truncate">{{ folderTitle }}</h1>
        <p class="page-subtitle tabular-nums">
          {{ folderDocuments.length === 1
            ? t('folders.docsInFolderOne', { count: folderDocuments.length })
            : t('folders.docsInFolderMany', { count: folderDocuments.length }) }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="btn-primary"
          @click="selectFilesAndAnalyze"
        >
          <UIcon name="i-lucide-upload" class="size-3.5" aria-hidden="true" />
          <span>{{ t('folders.importHere') }}</span>
        </button>
      </div>
    </div>

    <section :aria-label="t('folders.documentsAria')">
      <DocumentList
        :items="folderDocuments"
        :view-mode="viewMode"
        :show-folder="true"
        :empty-title="t('folders.emptyTitle')"
        :empty-description="t('folders.emptyDesc')"
      >
        <template #emptyActions>
          <button type="button" class="btn-primary" @click="selectFilesAndAnalyze">
            <UIcon name="i-lucide-upload" class="size-4" aria-hidden="true" />
            <span>{{ t('dashboard.importPdfs') }}</span>
          </button>
        </template>
      </DocumentList>
    </section>
  </div>
</template>

<style scoped>
.page-shell {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.breadcrumb-link {
  color: var(--text-secondary);
  text-decoration: none;
}

.breadcrumb-link:hover {
  color: var(--text-primary);
  text-decoration: underline;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.page-subtitle {
  margin-top: 2px;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
  background-color: var(--accent-bg);
  color: var(--accent-fg);
  border: 1px solid var(--accent-bg);
}

.btn-primary:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}
</style>
