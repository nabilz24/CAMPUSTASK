<script setup lang="ts">
import type { Task } from '~/utils/types'
import { PRIORITY_BADGES, dueLabel, isOverdue, formatDate } from '~/utils/format'

const props = defineProps<{ task: Task; showCourse?: boolean }>()
const emit = defineEmits<{ toggle: [task: Task]; edit: [task: Task]; delete: [task: Task] }>()

const priorityBadge = computed(() => PRIORITY_BADGES[props.task.priority])
const done = computed(() => props.task.status === 'done')
const overdue = computed(() => isOverdue(props.task))

const dueLabelText = computed(() => dueLabel(props.task))

const scoreClass = computed(() => {
  const s = props.task.score
  if (s == null) return ''
  if (s >= 70) return 'text-success'
  if (s >= 50) return 'text-warning'
  return 'text-error'
})

const dueTextClass = computed(() => {
  if (done.value) return 'text-(--ui-text-dimmed)'
  if (overdue.value) return 'font-semibold text-error'
  return 'text-(--ui-text-muted)'
})
</script>

<template>
  <div
    class="group flex items-center gap-3 border-b border-(--ui-border-muted) px-2 py-3 transition hover:bg-(--ui-bg-muted)"
  >
    <UButton
      :icon="done ? 'i-lucide-check' : ''"
      :color="done ? 'error' : 'neutral'"
      :variant="done ? 'solid' : 'outline'"
      :ui="done ? {} : { leadingIcon: 'text-(--ui-text-dimmed)' }"
      size="sm"
      square
      class="shrink-0 rounded-full"
      :aria-label="done ? 'Tandai belum selesai' : 'Tandai selesai'"
      @click="emit('toggle', task)"
    />

    <div class="min-w-0 flex-1">
      <p
        class="truncate font-medium"
        :class="done
          ? 'text-(--ui-text-dimmed) line-through'
          : 'text-(--ui-text-highlighted)'"
      >
        {{ task.title }}
      </p>
      <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <UBadge
          v-if="showCourse && task.course"
          :color="task.course.color"
          size="sm"
          variant="subtle"
        >
          {{ task.course.name }}
        </UBadge>
        <UBadge :color="priorityBadge.color" size="sm" variant="subtle">
          {{ priorityBadge.label }}
        </UBadge>
        <span
          v-if="task.score != null"
          class="flex items-center gap-1 font-mono font-semibold"
          :class="scoreClass"
        >
          <UIcon name="i-lucide-gauge" class="h-3.5 w-3.5" />
          {{ task.score }}
        </span>
        <span class="flex items-center gap-1 font-mono" :class="dueTextClass">
          <UIcon name="i-lucide-calendar" class="h-3.5 w-3.5" />
          {{ dueLabelText }}
          <span v-if="overdue && task.dueDate" class="text-(--ui-text-dimmed)">
            ({{ formatDate(task.dueDate) }})
          </span>
        </span>
      </div>
    </div>

    <UButtonGroup size="sm" class="opacity-0 transition group-hover:opacity-100 max-sm:opacity-100">
      <UButton
        icon="i-lucide-pencil"
        color="neutral"
        variant="ghost"
        aria-label="Edit tugas"
        @click="emit('edit', task)"
      />
      <UButton
        icon="i-lucide-trash-2"
        color="neutral"
        variant="ghost"
        aria-label="Hapus tugas"
        @click="emit('delete', task)"
      />
    </UButtonGroup>
  </div>
</template>