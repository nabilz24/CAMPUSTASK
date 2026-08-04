<script setup lang="ts">
import type { Course } from '~/utils/types'
import { COURSE_COLORS } from '~/utils/format'

const props = defineProps<{
  open: boolean
  course?: Course | null
}>()
const emit = defineEmits<{
  close: []
  save: [payload: Record<string, unknown>]
}>()

const form = reactive({
  name: '',
  code: '',
  lecturer: '',
  credits: 3,
  semester: '',
  color: 'primary'
})

const saving = ref(false)
const error = ref('')

watch(
  () => props.open,
  (open) => {
    if (open) {
      form.name = props.course?.name ?? ''
      form.code = props.course?.code ?? ''
      form.lecturer = props.course?.lecturer ?? ''
      form.credits = props.course?.credits ?? 3
      form.semester = props.course?.semester ?? ''
      form.color = props.course?.color ?? 'primary'
      error.value = ''
    }
  }
)

function close() {
  emit('close')
}

async function submit() {
  if (!form.name.trim()) {
    error.value = 'Nama mata kuliah wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    emit('save', {
      name: form.name.trim(),
      code: form.code.trim() || null,
      lecturer: form.lecturer.trim() || null,
      credits: form.credits,
      semester: form.semester.trim() || null,
      color: form.color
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
        {{ course ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah' }}
      </h3>
    </template>

    <template #body>
      <div class="space-y-4">
        <UAlert v-if="error" color="error" :title="error" variant="soft" />

      <UFormField label="Nama mata kuliah" required>
        <UInput
          v-model="form.name"
          placeholder="Contoh: Pemrograman Web"
          icon="i-lucide-book-open"
        />
      </UFormField>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UFormField label="Kode">
          <UInput v-model="form.code" placeholder="Contoh: IK-301" />
        </UFormField>
        <UFormField label="SKS">
          <UInput v-model.number="form.credits" type="number" min="0" max="24" />
        </UFormField>
      </div>

      <UFormField label="Dosen">
        <UInput v-model="form.lecturer" placeholder="Nama dosen pengampu" />
      </UFormField>

      <UFormField label="Semester">
        <UInput
          v-model="form.semester"
          placeholder="Contoh: Ganjil 2026/2027"
        />
      </UFormField>

      <UFormField label="Warna">
        <USelect v-model="form.color" :items="COURSE_COLORS" />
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
