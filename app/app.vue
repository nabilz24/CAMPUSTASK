<script setup lang="ts">
const { fetchMe } = useAuth()
const { run: runDeadlineCheck } = useDeadlineNotifications()

await fetchMe()

onMounted(() => {
  runDeadlineCheck()
})
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage :transition="{ name: 'page-fade' }" />
    </NuxtLayout>
    <UToaster />
  </div>
</template>
