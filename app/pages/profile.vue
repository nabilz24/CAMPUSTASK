<script setup lang="ts">
const { user, updateProfile } = useAuth()
const toast = useToast()

const name = ref(user.value?.name ?? '')
const email = computed(() => user.value?.email ?? '')

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

const savingName = ref(false)
const savingPassword = ref(false)

const notifState = ref<'default' | 'granted' | 'denied' | 'unsupported'>('default')

function loadNotifState() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    notifState.value = 'unsupported'
    return
  }
  notifState.value = Notification.permission as 'default' | 'granted' | 'denied'
}
loadNotifState()

async function enableNotifications() {
  if (typeof window === 'undefined' || !('Notification' in window)) return
  const permission = await Notification.requestPermission()
  notifState.value = permission
  if (permission === 'granted') {
    toast.add({
      title: 'Notifikasi diaktifkan',
      description: 'Kamu akan menerima pengingat untuk tenggat tugas.',
      color: 'success'
    })
  } else {
    toast.add({
      title: 'Izin ditolak',
      description: 'Aktifkan notifikasi lewat pengaturan browser untuk menerima pengingat.',
      color: 'warning'
    })
  }
}

async function saveProfile() {
  if (!name.value.trim() || name.value.trim().length < 2) {
    toast.add({ title: 'Nama minimal 2 karakter', color: 'warning' })
    return
  }
  savingName.value = true
  try {
    await updateProfile({ name: name.value.trim() })
    toast.add({ title: 'Profil diperbarui', color: 'success' })
  } catch (e: any) {
    toast.add({
      title: 'Gagal menyimpan profil',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  } finally {
    savingName.value = false
  }
}

async function savePassword() {
  if (newPassword.value.length < 6) {
    toast.add({ title: 'Password baru minimal 6 karakter', color: 'warning' })
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    toast.add({ title: 'Konfirmasi password tidak cocok', color: 'error' })
    return
  }
  savingPassword.value = true
  try {
    await updateProfile({
      currentPassword: currentPassword.value,
      newPassword: newPassword.value
    })
    toast.add({ title: 'Password diganti', color: 'success' })
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (e: any) {
    toast.add({
      title: 'Gagal mengganti password',
      description: e?.data?.message || 'Terjadi kesalahan',
      color: 'error'
    })
  } finally {
    savingPassword.value = false
  }
}
</script>

<template>
  <div class="py-8">
    <UContainer>
      <div class="section-head mb-8">
        <p class="eyebrow">Akun</p>
        <h1 class="mt-1 font-display text-3xl font-semibold tracking-tight text-(--ui-text-highlighted) sm:text-4xl">
          Profil
        </h1>
        <p class="mt-1.5 text-(--ui-text-muted)">
          Kelola identitas dan keamanan akunmu.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <UCard class="lg:col-span-2">
          <template #header>
            <h2 class="font-display text-xl font-semibold tracking-tight">Informasi pribadi</h2>
          </template>

          <div class="space-y-4">
            <UFormField label="Nama lengkap" required>
              <UInput v-model="name" icon="i-lucide-user-round" placeholder="Nama lengkap kamu" />
            </UFormField>
            <UFormField label="Email">
              <UInput :model-value="email" icon="i-lucide-mail" disabled />
              <p class="mt-1 text-xs text-(--ui-text-dimmed)">
                Email tidak dapat diubah.
              </p>
            </UFormField>
            <div class="flex justify-end">
              <UButton
                icon="i-lucide-check"
                label="Simpan Profil"
                :loading="savingName"
                @click="saveProfile"
              />
            </div>
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-display text-xl font-semibold tracking-tight">Notifikasi browser</h2>
          </template>

          <div class="space-y-4">
            <p class="text-sm text-(--ui-text-muted)">
              Dapatkan pengingat otomatis ketika ada tugas jatuh tempo hari ini, besok, atau terlambat.
            </p>
            <div
              class="flex items-center justify-between rounded-md border border-(--ui-border) bg-(--ui-bg) px-3 py-2.5 font-mono text-xs"
            >
              <span class="text-(--ui-text-muted)">Status izin</span>
              <UBadge
                :color="notifState === 'granted' ? 'success' : notifState === 'denied' ? 'error' : 'neutral'"
                size="sm"
                variant="subtle"
              >
                {{
                  notifState === 'granted'
                    ? 'Aktif'
                    : notifState === 'denied'
                      ? 'Ditolak'
                      : notifState === 'unsupported'
                        ? 'Tidak didukung'
                        : 'Belum diizinkan'
                }}
              </UBadge>
            </div>
            <UButton
              v-if="notifState !== 'granted' && notifState !== 'unsupported'"
              icon="i-lucide-bell-ring"
              label="Aktifkan Notifikasi"
              block
              @click="enableNotifications"
            />
          </div>
        </UCard>

        <UCard class="lg:col-span-3">
          <template #header>
            <h2 class="font-display text-xl font-semibold tracking-tight">Ganti password</h2>
          </template>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <UFormField label="Password saat ini" required>
              <UInput
                v-model="currentPassword"
                type="password"
                icon="i-lucide-lock"
                autocomplete="current-password"
              />
            </UFormField>
            <UFormField label="Password baru" required>
              <UInput
                v-model="newPassword"
                type="password"
                icon="i-lucide-lock"
                autocomplete="new-password"
              />
            </UFormField>
            <UFormField label="Konfirmasi password baru" required>
              <UInput
                v-model="confirmPassword"
                type="password"
                icon="i-lucide-lock"
                autocomplete="new-password"
              />
            </UFormField>
          </div>
          <div class="mt-4 flex justify-end">
            <UButton
              icon="i-lucide-shield-check"
              label="Ganti Password"
              :loading="savingPassword"
              @click="savePassword"
            />
          </div>
        </UCard>
      </div>
    </UContainer>
  </div>
</template>