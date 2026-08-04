<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  icon: string
  color?: string
}>()
</script>

<template>
  <div
    class="rise relative overflow-hidden rounded-lg border border-(--ui-border) bg-(--ui-bg-elevated) p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-(--ui-border-accented)"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="eyebrow truncate">{{ label }}</p>
        <p class="mt-2 font-display text-4xl font-semibold tracking-tight text-(--ui-text-highlighted)">
          {{ value }}
        </p>
      </div>
      <span
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-(--ui-border) bg-(--ui-bg)"
      >
        <UIcon :name="icon" :color="color ?? 'primary'" class="h-4.5 w-4.5" />
      </span>
    </div>
  </div>
</template>