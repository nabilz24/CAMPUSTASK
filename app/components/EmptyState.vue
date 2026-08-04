<script setup lang="ts">
defineProps<{
  icon?: string
  title?: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
    <span
      v-if="icon"
      class="flex h-12 w-12 items-center justify-center rounded-full border border-(--ui-border) bg-(--ui-bg)"
    >
      <UIcon :name="icon" class="h-6 w-6 text-(--ui-text-dimmed)" />
    </span>
    <div>
      <p v-if="title" class="font-display text-lg font-semibold text-(--ui-text-highlighted)">
        {{ title }}
      </p>
      <p v-if="description" class="mt-1 text-sm text-(--ui-text-muted)">
        {{ description }}
      </p>
    </div>
    <slot />
  </div>
</template>