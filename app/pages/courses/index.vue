<script setup lang="ts">
import type { Course } from '~/utils/types'

const toast = useToast()

const { data: courses, refresh, pending } = await useFetch<Course[]>('/api/courses')

const modalOpen = ref(false)
const editing = ref<Course | null>(null)
const deleting = ref<Course | null>(null)
const deletingLoading = ref(false)

const query = ref('')
const semester = ref('')
const filtering = computed(() => query.value !== '' || semester.value !== '')

const semesterItems = computed(() =>
  Array.from(new Set((courses.value ?? []).map((c) => c.semester).filter((s): s is string => !!s)))
    .sort()
    .map((s) => ({ label: s, value: s }))
)

const filteredCourses = computed(() => {
  const q = query.value.trim().toLowerCase()
  return (courses.value ?? []).filter((course) => {
    const matchesQuery =
      !q ||
      [course.name, course.code, course.lecturer]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(q))
    const matchesSemester = !semester.value || course.semester === semester.value
    return matchesQuery && matchesSemester
  })
})

function resetFilters() {
  query.value = ''
  semester.value = ''
}

const semesterStats = computed(() => {
  const bySemester = new Map<string, { total: number; count: number }>()
  for (const course of courses.value ?? []) {
    if (!course.semester) continue
    const stats = bySemester.get(course.semester) ?? { total: 0, count: 0 }
    for (const task of course.tasks ?? []) {
      if (task.status === 'done' && task.score != null) {
        stats.total += task.score
        stats.count += 1
      }
    }
    bySemester.set(course.semester, stats)
  }
  return [...bySemester.entries()]
    .map(([semester, s]) => ({
      semester,
      average: s.count ? Math.round((s.total / s.count) * 10) / 10 : null,
      count: s.count
    }))
    .sort((a, b) => a.semester.localeCompare(b.semester))
})

const deleteModalOpen = computed({
  get: () => deleting.value !== null,
  set: (v: boolean) => {
    if (!v) deleting.value = null
  }
})

function openCreate() {
  editing.value = null
  modalOpen.value = true
}

function openEdit(course: Course) {
  editing.value = course
  modalOpen.value = true
}

async function handleSave(payload: Record<string, unknown>) {
  try {
    if (editing.value) {
      await $fetch(`/api/courses/${editing.value.id}`, {
        method: 'PATCH',
        body: payload
      })
      toast.add({
        title: 'Berhasil',
        description: 'Mata kuliah diperbarui',
        color: 'success'
      })
    } else {
      await $fetch('/api/courses', { method: 'POST', body: payload })
      toast.add({
        title: 'Berhasil',
        description: 'Mata kuliah ditambahkan',
        color: 'success'
      })
    }
    modalOpen.value = false
    await refresh()
  } catch (e: any) {
    toast.add({
      title: 'Gagal menyimpan',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  }
}

async function handleDelete() {
  if (!deleting.value) return
  deletingLoading.value = true
  try {
    await $fetch(`/api/courses/${deleting.value.id}`, { method: 'DELETE' })
    toast.add({
      title: 'Mata kuliah dihapus',
      description: `"${deleting.value.name}" beserta tugasnya telah dihapus`,
      color: 'success'
    })
    deleting.value = null
    await refresh()
  } catch (e: any) {
    toast.add({
      title: 'Gagal menghapus',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  } finally {
    deletingLoading.value = false
  }
}
</script>

<template>
  <div class="py-8">
    <UContainer>
      <div class="mb-9 flex flex-wrap items-end justify-between gap-x-4 gap-y-5">
        <div class="section-head">
          <p class="eyebrow">Katalog</p>
          <h1 class="mt-1 font-display text-3xl font-semibold tracking-tight text-(--ui-text-highlighted) sm:text-4xl">
            Mata Kuliah
          </h1>
          <p class="mt-2 flex items-center gap-2 font-mono text-xs text-(--ui-text-muted)">
            <span class="h-1.5 w-1.5 rounded-full bg-primary" />
            {{ filtering ? `${filteredCourses.length} dari ${courses?.length ?? 0} mata kuliah` : `${courses?.length ?? 0} mata kuliah terdaftar` }}
          </p>
        </div>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Mata Kuliah"
          size="lg"
          @click="openCreate"
        />
      </div>

      <div class="mb-6 flex flex-wrap items-center gap-3">
        <UInput
          v-model="query"
          icon="i-lucide-search"
          placeholder="Cari nama, kode, atau dosen…"
          class="min-w-56 flex-1"
        >
          <template v-if="query" #trailing>
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              size="2xs"
              :aria-label="'Hapus pencarian'"
              @click="query = ''"
            />
          </template>
        </UInput>
        <USelect
          v-model="semester"
          :items="semesterItems"
          placeholder="Semua semester"
          class="min-w-44"
          :aria-label="'Filter semester'"
        />
        <UButton
          v-if="filtering"
          icon="i-lucide-filter-x"
          label="Reset"
          color="neutral"
          variant="outline"
          @click="resetFilters"
        />
      </div>

      <div v-if="semesterStats.length" class="mb-6 flex flex-wrap items-center gap-2">
        <span class="eyebrow mr-1">Rata-rata per semester</span>
        <span
          v-for="stat in semesterStats"
          :key="stat.semester"
          class="flex items-center gap-2 rounded-full border border-(--ui-border-accented) bg-(--ui-bg-elevated) px-3 py-1 font-mono text-xs text-(--ui-text-muted)"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-primary" />
          {{ stat.semester }}
          &middot;
          <span class="font-semibold text-(--ui-text-highlighted)">
            {{ stat.average !== null ? `rata-rata ${stat.average}` : 'belum dinilai' }}
          </span>
          <span v-if="stat.count" class="text-(--ui-text-dimmed)">{{ stat.count }} tugas dinilai</span>
        </span>
      </div>

      <div v-if="pending" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <USkeleton v-for="i in 6" :key="i" class="h-40" />
      </div>

      <div
        v-else-if="filteredCourses.length"
        class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <CourseCard
          v-for="course in filteredCourses"
          :key="course.id"
          :course="course"
          @edit="openEdit"
          @delete="(c: Course) => (deleting = c)"
        />
      </div>

      <EmptyState
        v-else-if="courses?.length"
        icon="i-lucide-search-x"
        title="Tidak ditemukan"
        description="Tidak ada mata kuliah yang cocok dengan pencarian atau filter semester."
      >
        <UButton icon="i-lucide-filter-x" label="Reset Filter" variant="outline" @click="resetFilters" />
      </EmptyState>

      <EmptyState
        v-else
        icon="i-lucide-graduation-cap"
        title="Belum ada mata kuliah"
        description="Tambahkan mata kuliah pertamamu untuk mulai mencatat tugas."
      >
        <UButton icon="i-lucide-plus" label="Tambah Mata Kuliah" @click="openCreate" />
      </EmptyState>

      <CourseFormModal
        :open="modalOpen"
        :course="editing"
        @close="modalOpen = false"
        @save="handleSave"
      />

      <UModal v-model:open="deleteModalOpen">
        <template #header>
          <h3 class="font-semibold">Hapus Mata Kuliah</h3>
        </template>
        <template #body>
          <p class="text-(--ui-text-toned)">
            Yakin ingin menghapus
            <span class="font-semibold">{{ deleting?.name }}</span>? Semua tugas di
            dalamnya juga akan ikut terhapus.
          </p>
        </template>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton
              label="Batal"
              color="neutral"
              variant="outline"
              @click="deleting = null"
            />
            <UButton
              label="Hapus"
              color="error"
              icon="i-lucide-trash-2"
              :loading="deletingLoading"
              @click="handleDelete"
            />
          </div>
        </template>
      </UModal>
    </UContainer>
  </div>
</template>
