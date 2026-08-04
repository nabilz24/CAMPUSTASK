import dayjs from 'dayjs'
import type { Task } from '~/utils/types'

const STORAGE_KEY = 'campustask_notified'

export function useDeadlineNotifications() {
  const { user } = useAuth()
  const toast = useToast()

  function getNotified(): string[] {
    if (typeof window === 'undefined') return []
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]') as string[]
    } catch {
      return []
    }
  }

  function markNotified(keys: string[]) {
    if (typeof window === 'undefined') return
    const merged = Array.from(new Set([...getNotified(), ...keys]))
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
  }

  function keyOf(task: Task) {
    return task.dueDate ? `${task.id}:${dayjs(task.dueDate).format('YYYY-MM-DD')}` : `${task.id}:none`
  }

  async function run() {
    if (!user.value || typeof window === 'undefined') return

    let tasks: Task[]
    try {
      tasks = await $fetch<Task[]>('/api/tasks')
    } catch {
      return
    }

    const today = dayjs().startOf('day')
    const urgent = tasks.filter((t) => {
      if (t.status === 'done' || !t.dueDate) return false
      const due = dayjs(t.dueDate).startOf('day')
      return due.isBefore(today, 'day') || due.isSame(today, 'day') || due.isSame(today.add(1, 'day'), 'day')
    })

    if (!urgent.length) return

    const already = new Set(getNotified())
    const fresh = urgent.filter((t) => !already.has(keyOf(t)))
    if (!fresh.length) return

    markNotified(fresh.map(keyOf))

    const overdue = fresh.filter((t) => dayjs(t.dueDate).isBefore(dayjs(), 'day')).length
    const todayCount = fresh.filter((t) => dayjs(t.dueDate).isSame(dayjs(), 'day')).length
    const tomorrowCount = fresh.length - overdue - todayCount

    const parts: string[] = []
    if (overdue) parts.push(`${overdue} terlambat`)
    if (todayCount) parts.push(`${todayCount} jatuh tempo hari ini`)
    if (tomorrowCount) parts.push(`${tomorrowCount} jatuh tempo besok`)

    const title = 'Tenggat tugas menunggu'
    const body = parts.join(', ') + ' — cek agendamu di CampusTask.'

    toast.add({
      title,
      description: body,
      color: 'warning'
    })

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body })
      } catch {
        // notifikasi browser gagal — abaikan
      }
    }
  }

  return { run }
}