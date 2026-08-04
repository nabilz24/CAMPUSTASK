<script setup lang="ts">
const { user } = useAuth()
if (user.value) {
  await navigateTo('/dashboard')
}

const steps = [
  {
    no: '01',
    title: 'Catat mata kuliah',
    description: 'Nama, kode, dosen, dan SKS — semua dalam satu kartu.'
  },
  {
    no: '02',
    title: 'Buat tugas',
    description: 'Berikan tenggat, prioritas, dan catatan singkat.'
  },
  {
    no: '03',
    title: 'Pantau kalender',
    description: 'Semua tenggat tampil dalam satu agenda bulanan.'
  }
]

const features = [
  {
    icon: 'i-lucide-graduation-cap',
    title: 'Kelola Mata Kuliah',
    description: 'Catat semua mata kuliah beserta kode, dosen, SKS, dan semester.'
  },
  {
    icon: 'i-lucide-clipboard-check',
    title: 'Lacak Tugas',
    description: 'Atur prioritas, tenggat waktu, dan status pengerjaan setiap tugas.'
  },
  {
    icon: 'i-lucide-calendar-days',
    title: 'Kalender Tenggat',
    description: 'Lihat semua tenggat tugas dalam satu kalender bulanan.'
  },
  {
    icon: 'i-lucide-layout-dashboard',
    title: 'Dashboard Statistik',
    description: 'Pantau progres, tugas selesai, dan tugas yang mendekati tenggat.'
  }
]

const agendaRows = [
  {
    dot: 'success',
    title: 'Tugas Pemrograman Web',
    due: '4 hari lalu',
    done: true
  },
  {
    dot: 'success',
    title: 'Kuis Struktur Data',
    due: '2 hari lalu',
    done: true
  },
  {
    dot: 'warning',
    title: 'Makalah Etika & Filsafat',
    due: 'Besok',
    done: false
  }
]
</script>

<template>
  <div class="paper-ruled overflow-hidden">
    <section class="pb-16 pt-16 sm:pb-20 sm:pt-24">
      <UContainer>
        <div class="mx-auto max-w-3xl text-center">
          <p class="eyebrow flex items-center justify-center gap-2">
            <UIcon name="i-lucide-graduation-cap" class="h-3.5 w-3.5" />
            Manajemen tugas mahasiswa
          </p>
          <h1 class="rise mt-6 font-display text-5xl font-semibold tracking-tight text-(--ui-text-highlighted) sm:text-6xl">
            Semua tugas kuliahmu,<br />
            <span class="red-underline">satu tempat.</span>
          </h1>
          <p class="rise mx-auto mt-6 max-w-xl text-lg text-(--ui-text-muted)">
            CampusTask adalah agenda kuliah digital — catat mata kuliah, buat
            tugas, dan jangan sampai ada tenggat yang terlewat.
          </p>
          <div class="rise mt-9 flex flex-wrap items-center justify-center gap-3">
            <UButton
              to="/register"
              size="lg"
              label="Mulai Mencatat"
              icon="i-lucide-pen-line"
            />
            <UButton
              to="/login"
              size="lg"
              color="neutral"
              variant="outline"
              label="Masuk"
            />
          </div>
        </div>

        <div class="mx-auto mt-14 max-w-md">
          <div
            class="rise -rotate-1 rounded-lg border border-(--ui-border-accented) bg-(--ui-bg-elevated) p-5 shadow-lg shadow-(--ui-border-muted) transition duration-500 hover:rotate-0"
            style="animation-delay: 220ms"
          >
            <div class="relative pl-3.5">
              <span class="absolute inset-y-0 left-0 w-[3px] rounded-full bg-redpen" />
              <div class="flex items-center justify-between">
                <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-(--ui-text-dimmed)">
                  Agenda &middot; 4 Agustus 2026
                </p>
                <p class="font-mono text-[11px] font-semibold text-(--ui-text-muted)">
                  2/3 selesai
                </p>
              </div>

              <div class="mt-3 divide-y divide-(--ui-border-muted)">
                <div
                  v-for="(row, i) in agendaRows"
                  :key="row.title"
                  class="rise flex items-center gap-3 py-2.5"
                  :style="{ animationDelay: `${320 + i * 90}ms` }"
                >
                  <span
                    class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                    :class="row.done ? 'bg-mark-500 text-mark-500' : 'border border-(--ui-border-accented)'"
                  >
                    <UIcon
                      v-if="row.done"
                      name="i-lucide-check"
                      class="h-3 w-3 text-white"
                    />
                    <span
                      v-else
                      class="h-2 w-2 rounded-full"
                      :class="row.dot === 'warning' ? 'bg-marker-400' : 'bg-graded-400'"
                    />
                  </span>
                  <p
                    class="min-w-0 flex-1 truncate text-sm font-medium"
                    :class="row.done
                      ? 'text-(--ui-text-dimmed) line-through'
                      : 'text-(--ui-text-highlighted)'"
                  >
                    {{ row.title }}
                  </p>
                  <p
                    class="font-mono text-[11px]"
                    :class="row.done ? 'text-(--ui-text-dimmed)' : 'font-semibold text-error'"
                  >
                    {{ row.due }}
                  </p>
                </div>
              </div>

              <p class="mt-3 border-t border-(--ui-border-muted) pt-2.5 font-mono text-[11px] text-(--ui-text-dimmed)">
                3 tenggat tersisa di bulan ini
              </p>
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <section class="pb-16">
      <UContainer>
        <div class="section-head mb-8">
          <p class="eyebrow">Cara kerjanya</p>
          <h2 class="mt-1 font-display text-3xl font-semibold tracking-tight text-(--ui-text-highlighted)">
            Tiga langkah, agenda rapi
          </h2>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div
            v-for="(step, i) in steps"
            :key="step.no"
            class="rise relative rounded-lg border border-(--ui-border) bg-(--ui-bg-elevated) p-5 shadow-sm sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none"
            :style="{ animationDelay: `${150 + i * 80}ms` }"
          >
            <span class="hidden items-center gap-3 sm:flex">
              <span class="h-px flex-1 bg-(--ui-border-muted)" />
              <span
                class="flex h-7 w-7 items-center justify-center rounded-full border border-(--ui-border-accented) font-mono text-xs font-semibold text-(--ui-text-muted)"
              >
                {{ step.no }}
              </span>
              <span class="h-px flex-1 bg-(--ui-border-muted)" />
            </span>
            <div class="flex items-start gap-3 sm:mt-5 sm:block">
              <span
                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-(--ui-border-accented) font-mono text-xs font-semibold text-(--ui-text-muted) sm:hidden"
              >
                {{ step.no }}
              </span>
              <div>
                <h3 class="font-semibold text-(--ui-text-highlighted)">{{ step.title }}</h3>
                <p class="mt-1 text-sm text-(--ui-text-muted)">{{ step.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <section class="pb-20">
      <UContainer>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(feature, i) in features"
            :key="feature.title"
            class="rise group relative overflow-hidden rounded-lg border border-(--ui-border) bg-(--ui-bg-elevated) p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-(--ui-border-accented)"
            :style="{ animationDelay: `${200 + i * 70}ms` }"
          >
            <span class="absolute inset-y-0 left-0 w-1 bg-error/80" />
            <span
              class="flex h-10 w-10 items-center justify-center rounded-md border border-(--ui-border) bg-(--ui-bg) text-primary transition-transform duration-300 group-hover:scale-105"
            >
              <UIcon :name="feature.icon" class="h-5 w-5" />
            </span>
            <h3 class="mt-4 font-semibold text-(--ui-text-highlighted)">
              {{ feature.title }}
            </h3>
            <p class="mt-1 text-sm text-(--ui-text-muted)">
              {{ feature.description }}
            </p>
          </div>
        </div>
      </UContainer>
    </section>
  </div>
</template>