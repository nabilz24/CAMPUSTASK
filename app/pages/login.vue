<script setup lang="ts">
const { login } = useAuth()
const toast = useToast()

const form = reactive({ email: '', password: '' })
const loading = ref(false)

async function submit() {
  if (!form.email || !form.password) {
    toast.add({
      title: 'Form belum lengkap',
      description: 'Isi email dan password terlebih dahulu',
      color: 'warning'
    })
    return
  }

  loading.value = true
  try {
    await login(form.email, form.password)
    await navigateTo('/dashboard')
  } catch (e: any) {
    toast.add({
      title: 'Login gagal',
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
          Masuk ke CampusTask
        </h1>
        <p class="mt-1 text-sm text-(--ui-text-muted)">
          Ambil pena, lanjutkan catatanmu
        </p>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <UFormField label="Email" required>
          <UInput
            v-model="form.email"
            type="email"
            placeholder="kamu@email.com"
            icon="i-lucide-mail"
            autocomplete="email"
          />
        </UFormField>

        <UFormField label="Password" required>
          <UInput
            v-model="form.password"
            type="password"
            placeholder="••••••••"
            icon="i-lucide-lock"
            autocomplete="current-password"
          />
        </UFormField>

        <UButton
          type="submit"
          block
          size="lg"
          label="Masuk"
          icon="i-lucide-log-in"
          :loading="loading"
        />
      </form>

      <p class="mt-6 text-center text-sm text-(--ui-text-muted)">
        Belum punya akun?
        <NuxtLink to="/register" class="font-medium text-primary hover:underline">
          Daftar sekarang
        </NuxtLink>
      </p>
    </UCard>
  </div>
</template>