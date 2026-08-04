<script setup lang="ts">
import dayjs from 'dayjs'
import 'dayjs/locale/id'
import type { Course, Task } from '~/utils/types'
import { formatDate, dueLabel, isOverdue } from '~/utils/format'

const { user } = useAuth()

const { data: courses } = await useFetch<Course[]>('/api/courses')
const { data: tasks } = await useFetch<Task[]>('/api/tasks')

dayjs.locale('id')

const stats = computed(() => {
  const all = tasks.value ?? []
  const now = dayjs()
  return {
    courses: courses.value?.length ?? 0,
    total: all.length,
    done: all.filter((t) => t.status === 'done').length,
    overdue: all.filter(
      (t) => t.status !== 'done' && t.dueDate && dayjs(t.dueDate).isBefore(now, 'day')
    ).length
  }
})

const upcoming = computed(() =>
  (tasks.value ?? [])
    .filter((t) => t.status !== 'done' && t.dueDate)
    .sort((a, b) => dayjs(a.dueDate!).valueOf() - dayjs(b.dueDate!).valueOf())
    .slice(0, 6)
)

const statusCounts = computed(() => {
  const all = tasks.value ?? []
  return {
    pending: all.filter((t) => t.status === 'pending').length,
    in_progress: all.filter((t) => t.status === 'in_progress').length,
    done: all.filter((t) => t.status === 'done').length
  }
})

const progress = computed(() => {
  const total = statusCounts.value.pending + statusCounts.value.in_progress + statusCounts.value.done
  if (total === 0) return 0
  return Math.round((statusCounts.value.done / total) * 100)
})

const averageScore = computed(() => {
  const scored = (tasks.value ?? []).filter((t) => t.status === 'done' && t.score != null)
  if (!scored.length) return null
  return Math.round((scored.reduce((s, t) => s + (t.score ?? 0), 0) / scored.length) * 10) / 10
})

const firstName = computed(() => user.value?.name?.split(' ')[0] ?? 'Mahasiswa')
const todayLabel = computed(() => dayjs().format('dddd, D MMMM YYYY'))

const agendaNote = computed(() => {
  const pending = stats.value.total - stats.value.done
  if (stats.value.overdue > 0 && pending > 0) {
    return `${stats.value.overdue} tugas terlambat, ${pending - stats.value.overdue} lainnya menanti di agenda.`
  }
  if (stats.value.overdue > 0) {
    return `${stats.value.overdue} tugas terlambat — cek tanda merahnya.`
  }
  if (pending > 0) {
    return `${pending} tugas menunggumu di agenda.`
  }
  return 'Semua tugas sudah beres. Kerja bagus!'
})
</script>

<template>
  <div class="py-8">
    <UContainer>
      <div class="section-head mb-8">
        <p class="eyebrow">{{ todayLabel }}</p>
        <h1 class="mt-1 font-display text-3xl font-semibold tracking-tight text-(--ui-text-highlighted) sm:text-4xl">
          Halo, {{ firstName }}.
        </h1>
        <p class="mt-1.5 text-(--ui-text-muted)">
          {{ agendaNote }}
        </p>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Mata kuliah"
          :value="stats.courses"
          icon="i-lucide-graduation-cap"
          color="primary"
        />
        <StatCard
          label="Total tugas"
          :value="stats.total"
          icon="i-lucide-clipboard-list"
          color="info"
        />
        <StatCard
          label="Selesai"
          :value="stats.done"
          icon="i-lucide-check-circle-2"
          color="success"
        />
        <StatCard
          label="Terlambat"
          :value="stats.overdue"
          icon="i-lucide-alert-triangle"
          color="error"
        />
      </div>

      <div class="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <UCard class="lg:col-span-2 border-(--ui-border)">
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-display text-xl font-semibold tracking-tight">Tenggat terdekat</h2>
              <UButton
                to="/tasks"
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-calendar-days"
                label="Lihat kalender"
              />
            </div>
          </template>

          <div v-if="upcoming.length" class="divide-y divide-(--ui-border-muted)">
            <NuxtLink
              v-for="task in upcoming"
              :key="task.id"
              :to="`/courses/${task.courseId}`"
              class="group flex items-center gap-3 px-1 py-3 transition hover:bg-(--ui-bg-muted)"
            >
              <span
                class="h-2.5 w-2.5 shrink-0 rounded-full"
                :style="{ backgroundColor: colorHex(task.course?.color) }"
              />
              <div class="min-w-0 flex-1">
                <p class="truncate font-medium" :class="isOverdue(task) ? 'text-error' : 'text-(--ui-text-highlighted)'">
                  {{ task.title }}
                </p>
                <p class="truncate text-xs text-(--ui-text-muted)">
                  {{ task.course?.name }}
                </p>
              </div>
              <span
                class="font-mono text-xs"
                :class="isOverdue(task) ? 'font-semibold text-error' : 'text-(--ui-text-dimmed)'"
              >
                {{ dueLabel(task) }}
              </span>
            </NuxtLink>
          </div>
          <EmptyState
            v-else
            icon="i-lucide-party-popper"
            title="Tidak ada tenggat terdekat"
            description="Semua tugas sudah beres. Kerja bagus!"
          />
        </UCard>

        <UCard class="border-(--ui-border)">
          <template #header>
            <h2 class="font-display text-xl font-semibold tracking-tight">Progres pengerjaan</h2>
          </template>

          <div class="space-y-6">
            <div>
              <div class="mb-2 flex items-center justify-between">
                <span class="eyebrow">Keseluruhan</span>
                <span class="font-display text-xl font-semibold text-(--ui-text-highlighted)">
                  {{ progress }}%
                </span>
              </div>
              <UProgress :value="progress" size="lg" color="primary" />
            </div>

            <div class="flex items-center justify-between border-t border-(--ui-border-muted) pt-4">
              <span class="flex items-center gap-2 text-sm">
                <span class="flex h-6 w-6 items-center justify-center rounded-md border border-(--ui-border) bg-(--ui-bg) text-primary">
                  <UIcon name="i-lucide-gauge" class="h-3.5 w-3.5" />
                </span>
                <span class="text-(--ui-text-muted)">Rata-rata nilai</span>
              </span>
              <span class="font-display text-lg font-semibold text-(--ui-text-highlighted)">
                {{ averageScore !== null ? averageScore : '—' }}
              </span>
            </div>

            <div class="space-y-2.5 border-t border-(--ui-border-muted) pt-4">
              <div class="flex items-center justify-between text-sm">
                <span class="flex items-center gap-2 text-(--ui-text-muted)">
                  <span class="h-2 w-2 rounded-full bg-warning" />
                  Belum dikerjakan
                </span>
                <span class="font-mono font-semibold text-(--ui-text-highlighted)">{{ statusCounts.pending }}</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="flex items-center gap-2 text-(--ui-text-muted)">
                  <span class="h-2 w-2 rounded-full bg-info" />
                  Sedang dikerjakan
                </span>
                <span class="font-mono font-semibold text-(--ui-text-highlighted)">{{ statusCounts.in_progress }}</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="flex items-center gap-2 text-(--ui-text-muted)">
                  <span class="h-2 w-2 rounded-full bg-success" />
                  Selesai
                </span>
                <span class="font-mono font-semibold text-(--ui-text-highlighted)">{{ statusCounts.done }}</span>
              </div>
            </div>
          </div>
        </UCard>
      </div>
    </UContainer>
  </div>
</template>