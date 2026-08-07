// https://nuxt.com/docs/api/configuration/nuxt-config
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

function prismaWasmPlugin() {
  return {
    name: 'prisma-wasm-inline',
    resolveId(source: string, importer?: string) {
      if (!source.endsWith('.wasm') && !source.endsWith('.wasm?module')) return null
      const file = source.replace(/\?module$/, '')
      const resolved = source.startsWith('.') && importer
        ? resolve(dirname(importer), file)
        : file
      return resolved + (source.endsWith('?module') ? '?module' : '')
    },
    load(id: string) {
      const match = id.match(/^(.*\.wasm)(\?module)?$/)
      if (!match) return null
      const base64 = readFileSync(match[1], 'base64')
      const bytes = `Uint8Array.from(atob("${base64}"), (c) => c.charCodeAt(0))`
      return match[2]
        ? `export default ${bytes}`
        : `export default new WebAssembly.Module(${bytes})`
    }
  }
}

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  nitro: {
    preset: 'cloudflare_module',
    rollupConfig: {
      plugins: [prismaWasmPlugin()]
    }
  },
  app: {
    head: {
      title: 'CampusTask',
      htmlAttrs: { lang: 'id' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'CampusTask - Aplikasi manajemen tugas mahasiswa' },
        { name: 'theme-color', content: '#16213e' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&display=swap'
        }
      ]
    }
  }
})
