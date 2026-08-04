<script setup lang="ts">
const { user, logout } = useAuth()
const route = useRoute()

const links = [
  { label: 'Dashboard', to: '/dashboard', icon: 'i-lucide-layout-dashboard' },
  { label: 'Mata Kuliah', to: '/courses', icon: 'i-lucide-graduation-cap' },
  { label: 'Kalender', to: '/tasks', icon: 'i-lucide-calendar-days' }
]

const userItems = computed(() => [
  [{ label: user.value?.name ?? '', icon: 'i-lucide-user' }],
  [
    {
      label: 'Profil',
      icon: 'i-lucide-user-round',
      to: '/profile'
    }
  ],
  [{ label: 'Keluar', icon: 'i-lucide-log-out', onSelect: () => logout() }]
])

function isActive(to: string) {
  return route.path === to
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-(--ui-bg)">
    <header
      v-if="user"
      class="sticky top-0 z-40 border-b border-(--ui-border) bg-(--ui-bg)/85 backdrop-blur"
    >
      <div class="mx-auto flex h-16 w-full max-w-(--ui-container) items-center justify-between px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-6">
          <NuxtLink to="/dashboard" class="flex items-center gap-2.5">
            <span class="flex h-8 w-8 items-center justify-center rounded-[4px] border border-(--ui-border-accented) bg-(--ui-bg-elevated) shadow-sm">
              <UIcon name="i-lucide-check" class="h-4 w-4 text-error" />
            </span>
            <span class="font-display text-lg font-semibold tracking-tight text-(--ui-text-highlighted)">
              CampusTask
            </span>
          </NuxtLink>
          <nav class="hidden items-center gap-1 sm:flex">
            <NuxtLink
              v-for="link in links"
              :key="link.to"
              :to="link.to"
              class="relative flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition"
              :class="isActive(link.to)
                ? 'text-(--ui-text-highlighted)'
                : 'text-(--ui-text-muted) hover:text-(--ui-text-highlighted)'"
            >
              <UIcon :name="link.icon" class="h-4 w-4" />
              {{ link.label }}
              <span
                v-if="isActive(link.to)"
                class="absolute inset-x-3 -bottom-[3px] h-[2px] rounded-full bg-error"
              />
            </NuxtLink>
          </nav>
        </div>
        <UDropdownMenu :items="userItems" :content="{ align: 'end' }">
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-user"
            :label="user.name"
            class="font-mono text-sm"
          />
        </UDropdownMenu>
      </div>
    </header>

    <header
      v-else
      class="border-b border-(--ui-border) bg-(--ui-bg)/85 backdrop-blur"
    >
      <div class="mx-auto flex h-16 w-full max-w-(--ui-container) items-center justify-between px-4 sm:px-6 lg:px-8">
        <NuxtLink to="/" class="flex items-center gap-2.5">
          <span class="flex h-8 w-8 items-center justify-center rounded-[4px] border border-(--ui-border-accented) bg-(--ui-bg-elevated) shadow-sm">
            <UIcon name="i-lucide-check" class="h-4 w-4 text-error" />
          </span>
          <span class="font-display text-lg font-semibold tracking-tight text-(--ui-text-highlighted)">
            CampusTask
          </span>
        </NuxtLink>
        <div class="flex items-center gap-2">
          <UButton to="/login" color="neutral" variant="ghost" label="Masuk" />
          <UButton to="/register" label="Daftar" />
        </div>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-(--ui-border) py-5">
      <div class="mx-auto flex w-full max-w-(--ui-container) flex-wrap items-center justify-between gap-2 px-4 text-xs font-mono text-(--ui-text-dimmed) sm:px-6 lg:px-8">
        <span>CampusTask &copy; 2026</span>
        <span>manajemen tugas mahasiswa</span>
      </div>
    </footer>
  </div>
</template>
