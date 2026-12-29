<script setup lang="ts">
const { init } = useVault()
const { theme, setTheme } = useTheme()

onMounted(async () => {
  setTheme(theme.value, false)
  await init()
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
