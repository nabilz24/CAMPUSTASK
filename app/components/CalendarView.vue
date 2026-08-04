<script setup lang="ts">
import dayjs from 'dayjs'
import type { Task } from '~/utils/types'
import { colorHex } from '~/utils/format'

const props = defineProps<{
  month: Date
  tasks: Task[]
  selected: string | null
}>()
const emit = defineEmits<{ select: [date: string] }>()

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const tasksByDay = computed(() => {
  const map = new Map<string, Task[]>()
  for (const task of props.tasks) {
    if (!task.dueDate) continue
    const key = dayjs(task.dueDate).format('YYYY-MM-DD')
    const list = map.get(key) ?? []
    list.push(task)
    map.set(key, list)
  }
  return map
})

const cells = computed(() => {
  const first = dayjs(props.month).startOf('month')
  const startOffset = (first.day() + 6) % 7
  const daysInMonth = first.daysInMonth()

  const result: { date: string | null; day: number }[] = []
  for (let i = 0; i < startOffset; i++) {
    result.push({ date: null, day: 0 })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    result.push({ date: first.date(d).format('YYYY-MM-DD'), day: d })
  }
  return result
})

const today = computed(() => dayjs().format('YYYY-MM-DD'))
</script>

<template>
  <div>
    <div class="grid grid-cols-7 gap-1">
      <div
        v-for="(weekday, i) in WEEKDAYS"
        :key="weekday"
        class="py-2 text-center font-mono text-[11px] font-semibold uppercase tracking-wider"
        :class="i >= 5 ? 'text-error/80' : 'text-(--ui-text-dimmed)'"
      >
        {{ weekday }}
      </div>
    </div>

    <div class="grid grid-cols-7 gap-1">
      <div
        v-for="(cell, i) in cells"
        :key="i"
        class="min-h-24 cursor-pointer rounded-md border p-1.5 transition sm:min-h-28"
        :class="[
          cell.date
            ? 'bg-(--ui-bg-elevated)'
            : 'pointer-events-none border-transparent',
          cell.date && cell.date !== selected && 'border-(--ui-border)',
          cell.date && cell.date !== selected && 'hover:border-primary/60',
          cell.date === selected && 'border-error ring-1 ring-error'
        ]"
        @click="cell.date && emit('select', cell.date)"
      >
        <template v-if="cell.date">
          <p
            class="mb-1 flex h-6 w-6 items-center justify-center rounded-full font-display text-sm font-semibold"
            :class="[
              cell.date === today && cell.date !== selected
                ? 'bg-primary text-primary-foreground'
                : 'text-(--ui-text-toned)',
              cell.date === selected && 'bg-error text-error-foreground',
              cell.date === selected && cell.date !== today && 'ring-2 ring-error/40'
            ]"
          >
            {{ cell.day }}
          </p>

          <div class="space-y-1">
            <div
              v-for="task in (tasksByDay.get(cell.date) ?? []).slice(0, 3)"
              :key="task.id"
              class="flex items-center gap-1.5 truncate rounded px-1 py-0.5 text-[11px]"
              :class="
                task.status === 'done'
                  ? 'text-(--ui-text-dimmed) line-through'
                  : 'text-(--ui-text-toned)'
              "
              :title="task.title"
            >
              <span
                class="h-2 w-2 shrink-0 rounded-full"
                :style="{ backgroundColor: colorHex(task.course?.color) }"
              />
              <span class="truncate">{{ task.title }}</span>
            </div>
            <p
              v-if="(tasksByDay.get(cell.date)?.length ?? 0) > 3"
              class="px-1 font-mono text-[11px] font-medium text-primary"
            >
              +{{ (tasksByDay.get(cell.date)?.length ?? 0) - 3 }} lainnya
            </p>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>