import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

// @prisma/client adalah CommonJS (default.js memakai spread), sehingga named
// export tidak terdeteksi oleh Node ESM. Gunakan require() untuk kompatibilitas.
const { PrismaClient } = require('@prisma/client') as typeof import('@prisma/client')

const prisma = new PrismaClient()

export { prisma }
