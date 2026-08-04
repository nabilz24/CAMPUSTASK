<script setup lang="ts">
const { register } = useAuth()
const toast = useToast()

const form = reactive({
  name: '',
  email: '',
  password: '',
  confirm: ''
})
const loading = ref(false)

async function submit() {
  if (!form.name || !form.email || !form.password) {
    toast.add({
      title: 'Form belum lengkap',
      description: 'Lengkapi semua field yang wajib diisi',
      color: 'warning'
    })
    return
  }
  if (form.password.length < 6) {
    toast.add({
      title: 'Password terlalu pendek',
      description: 'Password minimal 6 karakter',
      color: 'warning'
    })
    return
  }
  if (form.password !== form.confirm) {
    toast.add({
      title: 'Password tidak cocok',
      description: 'Konfirmasi password harus sama dengan password',
      color: 'error'
    })
    return
  }

  loading.value = true
  try {
    await register(form.name, form.email, form.password)
    toast.add({
      title: 'Berhasil daftar',
      description: `Selamat datang, ${form.name}!`,
      color: 'success'
    })
    await navigateTo('/dashboard')
  } catch (e: any) {
    toast.add({
      title: 'Registrasi gagal',
      description: e?.data?.message || 'Terjadi kesalahan, coba lagi',
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="paper-ruled flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
    <UCard class="rise w-full max-w-md border-(--ui-border-accented)">
      <div class="mb-6 text-center">
        <span
          class="mx-auto flex h-11 w-11 items-center justify-center rounded-[6px] border border-(--ui-border-accented) bg-(--ui-bg-elevated) shadow-sm"
        >
          <UIcon name="i-lucide-check" class="h-5 w-5 text-error" />
        </span>
        <h1 class="mt-4 font-display text-3xl font-semibold tracking-tight text-(--ui-text-highlighted)">
          Buka Buku Baru
        </h1>
        <p class="mt-1 text-sm text-(--ui-text-muted)">
          Mulai kelola mata kuliah dan tugasmu
        </p>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <UFormField label="Nama lengkap" required>
          <UInput
            v-model="form.name"
            placeholder="Nama kamu"
            icon="i-lucide-user"
            autocomplete="name"
          />
        </UFormField>

        <UFormField label="Email" required>
          <UInput
            v-model="form.email"
            type="email"
            placeholder="kamu@email.com"
            icon="i-lucide-mail"
            autocomplete="email"
          />
        </UFormField>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UFormField label="Password" required>
            <UInput
              v-model="form.password"
              type="password"
              placeholder="Min. 6 karakter"
              icon="i-lucide-lock"
              autocomplete="new-password"
            />
          </UFormField>
          <UFormField label="Konfirmasi" required>
            <UInput
              v-model="form.confirm"
              type="password"
              placeholder="Ulangi password"
              icon="i-lucide-lock"
              autocomplete="new-password"
            />
          </UFormField>
        </div>

        <UButton
          type="submit"
          block
          size="lg"
          label="Daftar"
          icon="i-lucide-user-plus"
          :loading="loading"
        />
      </form>

      <p class="mt-6 text-center text-sm text-(--ui-text-muted)">
        Sudah punya akun?
        <NuxtLink to="/login" class="font-medium text-primary hover:underline">
          Masuk di sini
        </NuxtLink>
      </p>
    </UCard>
  </div>
</template>