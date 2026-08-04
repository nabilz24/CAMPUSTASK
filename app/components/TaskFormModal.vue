<script setup lang="ts">
import type { Task, TaskPriority } from '~/utils/types'
import { PRIORITY_OPTIONS, toDateInput } from '~/utils/format'

const props = defineProps<{
  open: boolean
  task?: Task | null
  courseId?: string
}>()
const emit = defineEmits<{
  close: []
  save: [payload: Record<string, unknown>]
}>()

const form = reactive({
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium' as TaskPriority,
  score: '' as string
})

const saving = ref(false)
const error = ref('')

watch(
  () => props.open,
  (open) => {
    if (open) {
      form.title = props.task?.title ?? ''
      form.description = props.task?.description ?? ''
      form.dueDate = toDateInput(props.task?.dueDate)
      form.priority = props.task?.priority ?? 'medium'
      form.score = props.task?.score != null ? String(props.task.score) : ''
      error.value = ''
    }
  }
)

function close() {
  emit('close')
}

async function submit() {
  if (!form.title.trim()) {
    error.value = 'Judul tugas wajib diisi'
    return
  }
  const score = form.score === '' ? null : Number(form.score)
  if (score !== null && (Number.isNaN(score) || score < 0 || score > 100)) {
    error.value = 'Nilai harus antara 0 sampai 100'
    return
  }
  saving.value = true
  error.value = ''
  try {
    emit('save', {
      title: form.title.trim(),
      description: form.description.trim() || null,
      dueDate: form.dueDate || null,
      priority: form.priority,
      score
    })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UModal :open="open" @update:open="(v: boolean) => !v && close()">
    <template #header>
      <h3 class="font-semibold">
        {{ task ? 'Edit Tugas' : 'Tambah Tugas' }}
      </h3>
    </template>

    <template #body>
      <div class="space-y-4">
        <UAlert v-if="error" color="error" :title="error" variant="soft" />

      <UFormField label="Judul tugas" required>
        <UInput
          v-model="form.title"
          placeholder="Contoh: Mengerjakan kuis mingguan"
          icon="i-lucide-clipboard-list"
        />
      </UFormField>

      <UFormField label="Deskripsi">
        <UTextarea
          v-model="form.description"
          placeholder="Deskripsi detail tugas (opsional)"
          :rows="3"
        />
      </UFormField>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UFormField label="Tenggat waktu">
          <UInput v-model="form.dueDate" type="date" icon="i-lucide-calendar" />
        </UFormField>
        <UFormField label="Prioritas">
          <USelect v-model="form.priority" :items="PRIORITY_OPTIONS" />
        </UFormField>
      </div>

      <UFormField label="Nilai (0–100, opsional)">
        <UInput v-model="form.score" type="number" min="0" max="100" step="0.5" placeholder="Contoh: 87.5" icon="i-lucide-gauge" />
      </UFormField>
      </div>
    </template>

    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton label="Batal" color="neutral" variant="outline" @click="close" />
        <UButton
          label="Simpan"
          icon="i-lucide-check"
          :loading="saving"
          @click="submit"
        />
      </div>
    </template>
  </UModal>
</template>
