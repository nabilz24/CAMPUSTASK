import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const file = resolve('generated/prisma/internal/class.ts')
const wasmFile = resolve('generated/prisma/query_compiler_bg.sqlite.wasm')
let code = readFileSync(file, 'utf8')

const oldBlock = `config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_bg.sqlite.mjs"),

  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_bg.sqlite.wasm-base64.mjs")
    return await decodeBase64AsWasm(wasm)
  }
}`

const newBlock = `config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_bg.sqlite.mjs"),

  getQueryCompilerWasmModule: async () => {
    try {
      const wasm = await import("../query_compiler_bg.sqlite.wasm?module")
      return wasm.default
    } catch {
      const { wasm } = await import("@prisma/client/runtime/query_compiler_bg.sqlite.wasm-base64.mjs")
      return await decodeBase64AsWasm(wasm)
    }
  }
}`

if (!code.includes(oldBlock)) {
  throw new Error('patch-prisma-wasm: compilerWasm block not found')
}
code = code.replace(oldBlock, newBlock)

writeFileSync(file, code)

const base64Source = readFileSync(
  resolve('node_modules/@prisma/client/runtime/query_compiler_bg.sqlite.wasm-base64.mjs'),
  'utf8'
)
const match = base64Source.match(/const wasm = "([^"]+)"/)
if (!match) {
  throw new Error('patch-prisma-wasm: wasm base64 payload not found')
}
writeFileSync(wasmFile, Buffer.from(match[1], 'base64'))
console.log('[patch-prisma-wasm] OK')
