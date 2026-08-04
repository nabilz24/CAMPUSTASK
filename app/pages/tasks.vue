<script setup lang="ts">
import dayjs from 'dayjs'
import type { Task, TaskPriority, TaskStatus } from '~/utils/types'
import { formatDate, dueLabel, isOverdue, STATUS_OPTIONS, PRIORITY_OPTIONS } from '~/utils/format'

const toast = useToast()

const month = ref(dayjs().startOf('month'))
const monthKey = computed(() => month.value.format('YYYY-MM'))
const selected = ref<string | null>(dayjs().format('YYYY-MM-DD'))

const { data: tasks, refresh, pending } = await useFetch<Task[]>('/api/tasks', {
  query: { month: monthKey }
})

const selectedTasks = computed(() => {
  const day = dayjs(selected.value)
  return (tasks.value ?? []).filter((t) => {
    if (!t.dueDate) return false
    return dayjs(t.dueDate).isSame(day, 'day')
  })
})

function prevMonth() {
  month.value = month.value.subtract(1, 'month')
}

function nextMonth() {
  month.value = month.value.add(1, 'month')
}

function goToday() {
  month.value = dayjs().startOf('month')
  selected.value = dayjs().format('YYYY-MM-DD')
}

async function toggleTask(task: Task) {
  try {
    await $fetch(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      body: { status: task.status === 'done' ? 'pending' : 'done' }
    })
    await refresh()
  } catch (e: any) {
    toast.add({
      title: 'Gagal memperbarui status',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  }
}

const statusFilter = ref('')
const priorityFilter = ref('')
const sortBy = ref<'due_asc' | 'due_desc' | 'priority' | 'title' | 'status'>('due_asc')

const listActive = computed(
  () => statusFilter.value !== '' || priorityFilter.value !== '' || sortBy.value !== 'due_asc'
)

const sortItems = [
  { label: 'Tenggat terdekat', value: 'due_asc' },
  { label: 'Tenggat terjauh', value: 'due_desc' },
  { label: 'Prioritas tertinggi', value: 'priority' },
  { label: 'Judul A-Z', value: 'title' },
  { label: 'Berjalan lebih dulu', value: 'status' }
]

function resetListFilters() {
  statusFilter.value = ''
  priorityFilter.value = ''
  sortBy.value = 'due_asc'
}

const dueValue = (d: string | null) => (d ? dayjs(d).valueOf() : Number.MAX_SAFE_INTEGER)
const priorityRank: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 }
const statusRank: Record<TaskStatus, number> = { pending: 0, in_progress: 1, done: 2 }

const visibleTasks = computed(() => {
  const filtered = (tasks.value ?? []).filter((t) => {
    const okStatus = !statusFilter.value || t.status === statusFilter.value
    const okPriority = !priorityFilter.value || t.priority === priorityFilter.value
    return okStatus && okPriority
  })
  return [...filtered].sort((a, b) => {
    switch (sortBy.value) {
      case 'due_desc':
        return dueValue(b) - dueValue(a)
      case 'priority':
        return priorityRank[a.priority] - priorityRank[b.priority] || dueValue(a) - dueValue(b)
      case 'title':
        return a.title.localeCompare(b.title)
      case 'status':
        return statusRank[a.status] - statusRank[b.status] || dueValue(a) - dueValue(b)
      default:
        return dueValue(a) - dueValue(b)
    }
  })
})

const taskModalOpen = ref(false)
const editingTask = ref<Task | null>(null)
const deletingTask = ref<Task | null>(null)
const deleteTaskOpen = computed({
  get: () => deletingTask.value !== null,
  set: (v: boolean) => {
    if (!v) deletingTask.value = null
  }
})
const savingTask = ref(false)

function openEditTask(task: Task) {
  editingTask.value = task
  taskModalOpen.value = true
}

async function handleSaveTask(payload: Record<string, unknown>) {
  if (!editingTask.value) return
  savingTask.value = true
  try {
    await $fetch(`/api/tasks/${editingTask.value.id}`, {
      method: 'PATCH',
      body: payload
    })
    toast.add({ title: 'Tugas diperbarui', color: 'success' })
    taskModalOpen.value = false
    await refresh()
  } catch (e: any) {
    toast.add({
      title: 'Gagal menyimpan tugas',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  } finally {
    savingTask.value = false
  }
}

async function deleteTask() {
  if (!deletingTask.value) return
  try {
    await $fetch(`/api/tasks/${deletingTask.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Tugas dihapus', color: 'success' })
    deletingTask.value = null
    await refresh()
  } catch (e: any) {
    toast.add({
      title: 'Gagal menghapus tugas',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  }
}
</script>

<template>
  <div class="py-8">
    <UContainer>
      <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div class="section-head">
          <p class="eyebrow">Agenda Bulanan</p>
          <h1 class="mt-1 font-display text-3xl font-semibold tracking-tight text-(--ui-text-highlighted) sm:text-4xl">
            Kalender Tugas
          </h1>
          <p class="mt-1.5 text-(--ui-text-muted)">
            Pantau semua tenggat tugasmu dalam satu tampilan.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <UCard class="lg:col-span-2">
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-display text-xl font-semibold tracking-tight capitalize">
                {{ dayjs(month).format('MMMM YYYY') }}
              </h2>
              <UButtonGroup size="sm">
                <UButton
                  icon="i-lucide-chevron-left"
                  color="neutral"
                  variant="outline"
                  aria-label="Bulan sebelumnya"
                  @click="prevMonth"
                />
                <UButton
                  label="Hari ini"
                  color="neutral"
                  variant="outline"
                  @click="goToday"
                />
                <UButton
                  icon="i-lucide-chevron-right"
                  color="neutral"
                  variant="outline"
                  aria-label="Bulan berikutnya"
                  @click="nextMonth"
                />
              </UButtonGroup>
            </div>
          </template>

          <div v-if="pending">
            <USkeleton class="h-96" />
          </div>
          <CalendarView
            v-else
            :month="month.toDate()"
            :tasks="tasks ?? []"
            :selected="selected"
            @select="(d: string) => (selected = d)"
          />
        </UCard>

        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <h2 class="font-display text-xl font-semibold tracking-tight">Tugas</h2>
              <UBadge v-if="selected" color="primary" variant="subtle" size="sm" class="font-mono">
                {{ formatDate(selected) }}
              </UBadge>
            </div>
          </template>

          <div v-if="selectedTasks.length" class="divide-y divide-(--ui-border-muted)">
            <div
              v-for="task in selectedTasks"
              :key="task.id"
              class="rounded px-1 py-2.5 transition hover:bg-(--ui-bg-muted)"
            >
              <div class="flex items-start justify-between gap-2">
                <p
                  class="text-sm font-medium"
                  :class="task.status === 'done'
                    ? 'text-(--ui-text-dimmed) line-through'
                    : 'text-(--ui-text-highlighted)'"
                >
                  {{ task.title }}
                </p>
                <UButton
                  :icon="task.status === 'done' ? 'i-lucide-check' : ''"
                  :color="task.status === 'done' ? 'error' : 'neutral'"
                  :variant="task.status === 'done' ? 'solid' : 'outline'"
                  size="xs"
                  square
                  class="shrink-0 rounded-full"
                  :aria-label="task.status === 'done' ? 'Tandai belum selesai' : 'Tandai selesai'"
                  @click="toggleTask(task)"
                />
              </div>
              <NuxtLink
                :to="`/courses/${task.courseId}`"
                class="mt-1 flex items-center gap-2 text-xs text-(--ui-text-muted) hover:text-primary"
              >
                <span
                  class="h-2 w-2 rounded-full"
                  :style="{ backgroundColor: colorHex(task.course?.color) }"
                />
                {{ task.course?.name }}
                &middot;
                <span :class="task.status !== 'done' && isOverdue(task) ? 'font-semibold text-error' : ''">
                  {{ dueLabel(task) }}
                </span>
              </NuxtLink>
            </div>
          </div>
          <EmptyState
            v-else
            icon="i-lucide-calendar-x"
            title="Tidak ada tugas"
            description="Tidak ada tugas dengan tenggat pada tanggal ini."
          />
        </UCard>
      </div>

      <UCard class="mt-4">
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <h2 class="font-display text-xl font-semibold tracking-tight">Daftar tugas bulan ini</h2>
              <UBadge color="neutral" variant="subtle" size="sm" class="font-mono">
                {{ visibleTasks.length }} tugas
              </UBadge>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <USelect
                v-model="statusFilter"
                :items="STATUS_OPTIONS"
                placeholder="Semua status"
                class="min-w-40"
                aria-label="Filter status"
              />
              <USelect
                v-model="priorityFilter"
                :items="PRIORITY_OPTIONS"
                placeholder="Semua prioritas"
                class="min-w-40"
                aria-label="Filter prioritas"
              />
              <USelect
                v-model="sortBy"
                :items="sortItems"
                class="min-w-44"
                aria-label="Urutkan"
              />
              <UButton
                v-if="listActive"
                icon="i-lucide-filter-x"
                label="Reset"
                color="neutral"
                variant="outline"
                @click="resetListFilters"
              />
            </div>
          </div>
        </template>

        <div v-if="visibleTasks.length" class="divide-y divide-(--ui-border-muted)">
          <TaskItem
            v-for="task in visibleTasks"
            :key="task.id"
            :task="task"
            show-course
            @toggle="toggleTask"
            @edit="openEditTask"
            @delete="(t: Task) => (deletingTask = t)"
          />
        </div>
        <EmptyState
          v-else
          icon="i-lucide-list-filter"
          title="Tidak ada tugas"
          :description="listActive
            ? 'Tidak ada tugas yang cocok dengan filter.'
            : 'Belum ada tugas dengan tenggat pada bulan ini.'"
        >
          <UButton
            v-if="listActive"
            icon="i-lucide-filter-x"
            label="Reset Filter"
            variant="outline"
            @click="resetListFilters"
          />
        </EmptyState>
      </UCard>

      <TaskFormModal
        :open="taskModalOpen"
        :task="editingTask"
        @close="taskModalOpen = false"
        @save="handleSaveTask"
      />

      <UModal v-model:open="deleteTaskOpen">
        <template #header>
          <h3 class="font-semibold">Hapus Tugas</h3>
        </template>
        <template #body>
          <p class="text-(--ui-text-toned)">
            Yakin ingin menghapus tugas
            <span class="font-semibold">{{ deletingTask?.title }}</span>?
          </p>
        </template>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton
              label="Batal"
              color="neutral"
              variant="outline"
              @click="deletingTask = null"
            />
            <UButton
              label="Hapus"
              color="error"
              icon="i-lucide-trash-2"
              @click="deleteTask"
            />
          </div>
        </template>
      </UModal>
    </UContainer>
  </div>
</template>
