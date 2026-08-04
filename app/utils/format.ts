import dayjs from 'dayjs'
import 'dayjs/locale/id'
import type { TaskPriority, TaskStatus } from '~/utils/types'

dayjs.locale('id')

export function formatDate(date: string | Date | null | undefined, format = 'DD MMM YYYY') {
  if (!date) return '-'
  return dayjs(date).format(format)
}

export function formatDateTime(date: string | Date | null | undefined) {
  if (!date) return '-'
  return dayjs(date).format('DD MMM YYYY, HH:mm')
}

export function isOverdue(task: { dueDate: string | null; status: TaskStatus }) {
  if (!task.dueDate || task.status === 'done') return false
  return dayjs(task.dueDate).isBefore(dayjs(), 'day')
}

export function dueLabel(task: { dueDate: string | null; status: TaskStatus }) {
  if (!task.dueDate) return 'Tanpa tenggat'
  if (task.status === 'done') return formatDate(task.dueDate)
  if (dayjs(task.dueDate).isBefore(dayjs(), 'day')) {
    const diff = Math.abs(dayjs(task.dueDate).diff(dayjs(), 'day'))
    return `Terlambat ${diff} hari`
  }
  if (dayjs(task.dueDate).isSame(dayjs(), 'day')) return 'Hari ini'
  if (dayjs(task.dueDate).isSame(dayjs().add(1, 'day'), 'day')) return 'Besok'
  return `${dayjs(task.dueDate).diff(dayjs(), 'day')} hari lagi`
}

export function toDateInput(date: string | Date | null | undefined) {
  if (!date) return ''
  return dayjs(date).format('YYYY-MM-DD')
}

export const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'pending', label: 'Belum dikerjakan' },
  { value: 'in_progress', label: 'Sedang dikerjakan' },
  { value: 'done', label: 'Selesai' }
]

export const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Rendah' },
  { value: 'medium', label: 'Sedang' },
  { value: 'high', label: 'Tinggi' }
]

export const STATUS_BADGES: Record<TaskStatus, { label: string; color: string }> = {
  pending: { label: 'Belum dikerjakan', color: 'warning' },
  in_progress: { label: 'Sedang dikerjakan', color: 'info' },
  done: { label: 'Selesai', color: 'success' }
}

export const PRIORITY_BADGES: Record<TaskPriority, { label: string; color: string }> = {
  low: { label: 'Rendah', color: 'neutral' },
  medium: { label: 'Sedang', color: 'info' },
  high: { label: 'Tinggi', color: 'error' }
}

export const COLOR_HEX: Record<string, string> = {
  primary: '#2e55e0',
  red: '#ef4444',
  orange: '#f97316',
  amber: '#f59e0b',
  yellow: '#eab308',
  lime: '#84cc16',
  green: '#22c55e',
  emerald: '#10b981',
  teal: '#14b8a6',
  cyan: '#06b6d4',
  sky: '#0ea5e9',
  blue: '#3b82f6',
  indigo: '#6366f1',
  violet: '#8b5cf6',
  purple: '#a855f7',
  fuchsia: '#d946ef',
  pink: '#ec4899',
  rose: '#f43f5e'
}

export function colorHex(color?: string | null) {
  return COLOR_HEX[color ?? 'primary'] ?? COLOR_HEX.primary
}

export const COURSE_COLORS = [
  { value: 'primary', label: 'Biru (primary)' },
  { value: 'red', label: 'Merah' },
  { value: 'orange', label: 'Oranye' },
  { value: 'amber', label: 'Amber' },
  { value: 'green', label: 'Hijau' },
  { value: 'emerald', label: 'Emerald' },
  { value: 'teal', label: 'Teal' },
  { value: 'cyan', label: 'Cyan' },
  { value: 'sky', label: 'Langit' },
  { value: 'indigo', label: 'Indigo' },
  { value: 'violet', label: 'Ungu' },
  { value: 'pink', label: 'Pink' },
  { value: 'rose', label: 'Rose' }
]

export function statusLabel(status: TaskStatus) {
  return STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status
}
