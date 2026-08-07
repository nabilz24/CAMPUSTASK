import { PrismaClient } from '../generated/prisma/client'
import { PrismaBetterSQLite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcryptjs'
import dayjs from 'dayjs'

const prisma = new PrismaClient({
  adapter: new PrismaBetterSQLite3({ url: 'file:./prisma/dev.db' })
})

async function main() {
  const email = 'demo@campustask.test'
  const existing = await prisma.user.findUnique({ where: { email } })

  if (existing) {
    console.log('Seed: user demo sudah ada, lewati.')
    return
  }

  const passwordHash = await bcrypt.hash('rahasia123', 10)
  const user = await prisma.user.create({
    data: { name: 'Nabil Mahasiswa', email, passwordHash }
  })

  const courses = await Promise.all([
    prisma.course.create({
      data: {
        userId: user.id,
        name: 'Pemrograman Web',
        code: 'IK-301',
        lecturer: 'Dr. Andi Wijaya',
        credits: 3,
        semester: 'Ganjil 2026/2027',
        color: 'primary'
      }
    }),
    prisma.course.create({
      data: {
        userId: user.id,
        name: 'Basis Data',
        code: 'IK-302',
        lecturer: 'Prof. Siti Rahma',
        credits: 3,
        semester: 'Ganjil 2026/2027',
        color: 'emerald'
      }
    }),
    prisma.course.create({
      data: {
        userId: user.id,
        name: 'Jaringan Komputer',
        code: 'IK-303',
        lecturer: 'Ir. Budi Santoso',
        credits: 2,
        semester: 'Ganjil 2026/2027',
        color: 'orange'
      }
    })
  ])

  const tasks = [
    {
      courseId: courses[0].id,
      title: 'Membuat landing page dengan Tailwind',
      description: 'Halaman landing sederhana responsive untuk portofolio.',
      dueDate: dayjs().add(2, 'day').toDate(),
      status: 'in_progress',
      priority: 'high'
    },
    {
      courseId: courses[0].id,
      title: 'Kuis mingguan: HTML & CSS',
      description: 'Kuis online melalui LMS.',
      dueDate: dayjs().add(5, 'day').toDate(),
      status: 'pending',
      priority: 'medium'
    },
    {
      courseId: courses[1].id,
      title: 'Tugas ERD Sistem Perpustakaan',
      description: 'Buat ERD lengkap dengan relasi dan kardinalitas.',
      dueDate: dayjs().add(1, 'day').toDate(),
      status: 'pending',
      priority: 'high'
    },
    {
      courseId: courses[1].id,
      title: 'Latihan SQL: JOIN dan subquery',
      description: 'Kerjakan 20 soal latihan.',
      dueDate: dayjs().add(10, 'day').toDate(),
      status: 'pending',
      priority: 'low'
    },
    {
      courseId: courses[2].id,
      title: 'Praktikum subnetting IPv4',
      description: 'Laporan hasil praktikum dikumpulkan format PDF.',
      dueDate: dayjs().add(7, 'day').toDate(),
      status: 'done',
      priority: 'medium'
    },
    {
      courseId: courses[2].id,
      title: 'Simulasi routing dengan Cisco Packet Tracer',
      description: 'Buat topologi 3 router dan konfigurasi OSPF.',
      dueDate: dayjs().add(-1, 'day').toDate(),
      status: 'pending',
      priority: 'medium'
    }
  ]

  for (const task of tasks) {
    await prisma.task.create({
      data: {
        userId: user.id,
        ...task
      }
    })
  }

  console.log('Seed selesai. Login demo: demo@campustask.test / rahasia123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
