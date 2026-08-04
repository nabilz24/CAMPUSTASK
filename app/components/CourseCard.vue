<script setup lang="ts">
import type { Course } from '~/utils/types'

const props = defineProps<{ course: Course }>()
const emit = defineEmits<{ edit: [course: Course]; delete: [course: Course] }>()

const totalTasks = computed(() => props.course._count?.tasks ?? 0)
const doneCount = computed(
  () => props.course.tasks?.filter((t) => t.status === 'done').length ?? 0
)
const progress = computed(() => {
  if (totalTasks.value === 0) return 0
  return Math.round((doneCount.value / totalTasks.value) * 100)
})
const hasTasks = computed(() => totalTasks.value > 0)

const actionItems = computed(() => [
  [
    {
      label: 'Edit',
      icon: 'i-lucide-pencil',
      onSelect: () => emit('edit', props.course)
    },
    {
      label: 'Hapus',
      icon: 'i-lucide-trash-2',
      color: 'error',
      onSelect: () => emit('delete', props.course)
    }
  ]
])
</script>

<template>
  <NuxtLink :to="`/courses/${course.id}`" class="group block h-full rounded-lg outline-none">
    <div
      class="rise flex h-full flex-col rounded-lg border border-(--ui-border) bg-(--ui-bg-elevated) shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-(--ui-border-accented) hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-primary/60"
    >
      <div class="flex items-start justify-between gap-3 px-4 pt-4">
        <div class="flex min-w-0 items-center gap-2">
          <span
            class="h-2 w-2 shrink-0 rounded-full"
            :style="{ backgroundColor: colorHex(course.color) }"
          />
          <p class="truncate font-mono text-[11px] font-medium uppercase tracking-wider text-(--ui-text-dimmed)">
            {{ course.code || 'Tanpa kode' }}
          </p>
        </div>
        <div class="flex shrink-0 items-center gap-1" @click.prevent>
          <span class="font-mono text-[11px] text-(--ui-text-dimmed)">{{ course.credits }} SKS</span>
          <UDropdownMenu :items="actionItems" :content="{ align: 'end' }">
            <UButton
              icon="i-lucide-more-horizontal"
              color="neutral"
              variant="ghost"
              size="xs"
            />
          </UDropdownMenu>
        </div>
      </div>

      <div class="min-w-0 flex-1 px-4">
        <h3
          class="mt-2.5 line-clamp-2 min-h-11 leading-snug font-semibold text-(--ui-text-highlighted) transition-colors group-hover:text-primary"
        >
          {{ course.name }}
        </h3>
        <p class="mt-1.5 flex items-center gap-1.5 truncate text-sm text-(--ui-text-muted)">
          <UIcon name="i-lucide-user-round" class="h-3.5 w-3.5 shrink-0" />
          {{ course.lecturer || 'Belum ada dosen' }}
        </p>
        <p v-if="course.semester" class="mt-1 flex items-center gap-1.5 font-mono text-xs text-(--ui-text-dimmed)">
          <UIcon name="i-lucide-calendar" class="h-3 w-3 shrink-0" />
          {{ course.semester }}
        </p>
      </div>

      <div class="mt-auto px-4 pb-4 pt-4">
        <div class="flex items-center justify-between gap-3">
          <p class="font-mono text-[11px] text-(--ui-text-muted)">
            {{ doneCount }}/{{ totalTasks }} selesai
          </p>
          <p
            v-if="hasTasks"
            class="font-mono text-[11px] font-semibold"
            :style="{ color: colorHex(course.color) }"
          >
            {{ progress }}%
          </p>
          <p v-else class="font-mono text-[11px] text-(--ui-text-dimmed)">belum ada tugas</p>
        </div>
        <div class="mt-2 h-1 overflow-hidden rounded-full bg-(--ui-bg-muted)">
          <div
            class="h-full rounded-full transition-all duration-300"
            :style="{
              width: `${progress}%`,
              backgroundColor: hasTasks ? colorHex(course.color) : 'transparent'
            }"
          />
        </div>
      </div>
    </div>
  </NuxtLink>
</template>