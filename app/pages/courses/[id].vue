<script setup lang="ts">
import type { Course, Task } from '~/utils/types'

const route = useRoute()
const toast = useToast()

const courseId = route.params.id as string

const { data: course, refresh: refreshCourse } = await useFetch<Course>(
  `/api/courses/${courseId}`
)
const { data: tasks, refresh: refreshTasks, pending } = await useFetch<Task[]>(
  '/api/tasks',
  { query: { courseId } }
)

const taskModalOpen = ref(false)
const editingTask = ref<Task | null>(null)
const deletingTask = ref<Task | null>(null)
const deleteTaskOpen = computed({
  get: () => deletingTask.value !== null,
  set: (v: boolean) => {
    if (!v) deletingTask.value = null
  }
})

const courseEditOpen = ref(false)
const savingTask = ref(false)

function openAddTask() {
  editingTask.value = null
  taskModalOpen.value = true
}

function openEditTask(task: Task) {
  editingTask.value = task
  taskModalOpen.value = true
}

async function handleSaveTask(payload: Record<string, unknown>) {
  savingTask.value = true
  try {
    if (editingTask.value) {
      await $fetch(`/api/tasks/${editingTask.value.id}`, {
        method: 'PATCH',
        body: payload
      })
      toast.add({ title: 'Tugas diperbarui', color: 'success' })
    } else {
      await $fetch('/api/tasks', {
        method: 'POST',
        body: { ...payload, courseId }
      })
      toast.add({ title: 'Tugas ditambahkan', color: 'success' })
    }
    taskModalOpen.value = false
    await refreshTasks()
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

async function toggleTask(task: Task) {
  try {
    await $fetch(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      body: { status: task.status === 'done' ? 'pending' : 'done' }
    })
    await refreshTasks()
  } catch (e: any) {
    toast.add({
      title: 'Gagal memperbarui status',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  }
}

async function deleteTask() {
  if (!deletingTask.value) return
  try {
    await $fetch(`/api/tasks/${deletingTask.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Tugas dihapus', color: 'success' })
    deletingTask.value = null
    await refreshTasks()
  } catch (e: any) {
    toast.add({
      title: 'Gagal menghapus tugas',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  }
}

async function handleSaveCourse(payload: Record<string, unknown>) {
  try {
    await $fetch(`/api/courses/${courseId}`, {
      method: 'PATCH',
      body: payload
    })
    toast.add({ title: 'Mata kuliah diperbarui', color: 'success' })
    courseEditOpen.value = false
    await refreshCourse()
  } catch (e: any) {
    toast.add({
      title: 'Gagal menyimpan',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  }
}

const counts = computed(() => {
  const all = tasks.value ?? []
  const scored = all.filter((t) => t.status === 'done' && t.score != null)
  return {
    total: all.length,
    done: all.filter((t) => t.status === 'done').length,
    average: scored.length
      ? Math.round((scored.reduce((s, t) => s + (t.score ?? 0), 0) / scored.length) * 10) / 10
      : null
  }
})

const taskFilter = ref<'all' | 'active' | 'done'>('all')

const visibleTasks = computed(() => {
  const all = tasks.value ?? []
  if (taskFilter.value === 'done') return all.filter((t) => t.status === 'done')
  if (taskFilter.value === 'active') return all.filter((t) => t.status !== 'done')
  return all
})
</script>

<template>
  <div class="py-8">
    <UContainer>
      <UButton
        to="/courses"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-arrow-left"
        label="Kembali ke Mata Kuliah"
        class="mb-4"
      />

      <div
        v-if="course"
        class="rise relative mb-6 overflow-hidden rounded-lg border border-(--ui-border) bg-(--ui-bg-elevated) shadow-sm"
      >
        <span
          class="absolute inset-y-0 left-0 w-1.5"
          :style="{ backgroundColor: colorHex(course.color) }"
        />
        <div class="flex flex-wrap items-start justify-between gap-4 p-6 pl-8">
          <div class="flex items-start gap-4">
            <div
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-(--ui-border) bg-(--ui-bg)"
              :style="{ color: colorHex(course.color) }"
            >
              <UIcon name="i-lucide-graduation-cap" class="h-6 w-6" />
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-3">
                <h1 class="font-display text-2xl font-semibold tracking-tight text-(--ui-text-highlighted)">
                  {{ course.name }}
                </h1>
                <UBadge :color="course.color" variant="subtle" class="font-mono">
                  {{ course.code || 'Tanpa kode' }}
                </UBadge>
              </div>
              <div class="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm text-(--ui-text-muted)">
                <span class="flex items-center gap-1.5">
                  <UIcon name="i-lucide-user-round" class="h-4 w-4" />
                  {{ course.lecturer || 'Belum ada dosen' }}
                </span>
                <span class="flex items-center gap-1.5">
                  <UIcon name="i-lucide-layers" class="h-4 w-4" />
                  {{ course.credits }} SKS
                </span>
                <span v-if="course.semester" class="flex items-center gap-1.5">
                  <UIcon name="i-lucide-calendar" class="h-4 w-4" />
                  {{ course.semester }}
                </span>
              </div>
            </div>
          </div>
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-pencil"
            label="Edit Mata Kuliah"
            @click="courseEditOpen = true"
          />
        </div>
      </div>

      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div class="section-head">
          <p class="eyebrow">Agenda</p>
          <h2 class="font-display text-2xl font-semibold tracking-tight text-(--ui-text-highlighted)">Daftar Tugas</h2>
          <p class="mt-0.5 text-sm text-(--ui-text-muted)">
            {{ counts.done }} dari {{ counts.total }} tugas selesai
            <span v-if="counts.average !== null" class="font-mono">
              &middot; rata-rata <span class="font-semibold text-(--ui-text-highlighted)">{{ counts.average }}</span>
            </span>
          </p>
        </div>
        <div class="flex items-center gap-2">
          <UButtonGroup size="sm" variant="outline">
            <UButton
              label="Semua"
              :color="taskFilter === 'all' ? 'primary' : 'neutral'"
              @click="taskFilter = 'all'"
            />
            <UButton
              label="Berjalan"
              :color="taskFilter === 'active' ? 'primary' : 'neutral'"
              @click="taskFilter = 'active'"
            />
            <UButton
              label="Selesai"
              :color="taskFilter === 'done' ? 'primary' : 'neutral'"
              @click="taskFilter = 'done'"
            />
          </UButtonGroup>
          <UButton
            icon="i-lucide-plus"
            label="Tambah Tugas"
            size="lg"
            @click="openAddTask"
          />
        </div>
      </div>

      <div v-if="pending" class="space-y-2">
        <USkeleton v-for="i in 3" :key="i" class="h-16" />
      </div>

      <div v-else-if="visibleTasks.length" class="space-y-2">
        <TaskItem
          v-for="task in visibleTasks"
          :key="task.id"
          :task="task"
          @toggle="toggleTask"
          @edit="openEditTask"
          @delete="(t: Task) => (deletingTask = t)"
        />
      </div>

      <EmptyState
        v-else-if="tasks?.length"
        icon="i-lucide-filter"
        :title="taskFilter === 'done' ? 'Belum ada tugas selesai' : 'Semua tugas sudah selesai'"
        :description="taskFilter === 'done' ? 'Tugas yang ditandai selesai akan muncul di sini.' : 'Tidak ada tugas berjalan di tab ini.'"
      >
        <UButton
          v-if="taskFilter !== 'all'"
          icon="i-lucide-list"
          label="Lihat Semua"
          variant="outline"
          @click="taskFilter = 'all'"
        />
      </EmptyState>

      <EmptyState
        v-else
        icon="i-lucide-clipboard-list"
        title="Belum ada tugas"
        description="Tambahkan tugas pertama untuk mata kuliah ini."
      >
        <UButton icon="i-lucide-plus" label="Tambah Tugas" @click="openAddTask" />
      </EmptyState>

      <TaskFormModal
        :open="taskModalOpen"
        :task="editingTask"
        :course-id="courseId"
        @close="taskModalOpen = false"
        @save="handleSaveTask"
      />

      <CourseFormModal
        :open="courseEditOpen"
        :course="course"
        @close="courseEditOpen = false"
        @save="handleSaveCourse"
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
