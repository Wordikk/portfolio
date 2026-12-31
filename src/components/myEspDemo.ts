export const plannedMinutes = 600
export const dayCount = 30
export const endDate = '2024-05-14'

const laser02Pattern: Array<number | null> = [600, 580, null, 560, 540, 0, 520, 500, 480, 600]

export type Region = 'north' | 'south' | 'all'
export type Status = 'open' | 'scheduled' | 'resolved'
export type Range = 7 | 30
export type Lang = 'en' | 'pl'

export type Machine = {
  id: string
  name: string
  region: Exclude<Region, 'all'>
  customer: boolean
  available: Array<number | null>
}

export type RequestRecord = {
  id: 'SR-029' | 'SR-042' | 'SR-038' | 'SR-051'
  machineId: string
  region: Exclude<Region, 'all'>
  status: Status
  technician: string | null
  visit: string | null
}

export type DayPoint = {
  date: string
  available: number | null
  planned: number
}

export type Summary = {
  available: number
  planned: number
  percent: number | null
  missing: number
}

const end = Date.UTC(2024, 4, 14)

export const dates: string[] = Array.from({ length: dayCount }, (_, index) => {
  const date = new Date(end)
  date.setUTCDate(date.getUTCDate() - (dayCount - 1 - index))
  return date.toISOString().slice(0, 10)
})

export const machines: Machine[] = [
  {
    id: 'l02',
    name: 'Laser 02',
    region: 'north',
    customer: true,
    available: Array.from({ length: dayCount }, (_, index) => laser02Pattern[index % laser02Pattern.length]),
  },
  {
    id: 'l07',
    name: 'Laser 07',
    region: 'north',
    customer: true,
    available: Array.from({ length: dayCount }, (_, index) => (index % 5 === 4 ? null : 590)),
  },
  {
    id: 'l11',
    name: 'Laser 11',
    region: 'south',
    customer: false,
    available: Array.from({ length: dayCount }, (_, index) => (index % 7 === 0 ? null : 570)),
  },
]

export const storyRequest: RequestRecord = {
  id: 'SR-042', machineId: 'l02', region: 'north', status: 'scheduled', technician: 'Alex Nowak', visit: '2024-05-14T09:30',
}

export const requests: RequestRecord[] = [
  storyRequest,
  { id: 'SR-029', machineId: 'l07', region: 'north', status: 'resolved', technician: 'Alex Nowak', visit: '2024-04-24T11:00' },
  { id: 'SR-038', machineId: 'l07', region: 'north', status: 'open', technician: null, visit: null },
  { id: 'SR-051', machineId: 'l11', region: 'south', status: 'scheduled', technician: 'Mina Berg', visit: '2024-05-16T13:00' },
]

export const customerMachines = machines.filter(machine => machine.customer)

export function machineById(id: string): Machine | undefined {
  return machines.find(machine => machine.id === id)
}

export function formatPercent(value: number | null, lang: Lang): string {
  if (value === null) return lang === 'pl' ? 'Brak pomiaru' : 'No measurement'
  const rounded = value.toFixed(1)
  return `${lang === 'pl' ? rounded.replace('.', ',') : rounded}%`
}

export function formatDay(date: string, lang: Lang): string {
  const label = new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    month: 'short',
    day: 'numeric',
  })
  return label
}

export function formatVisit(iso: string | null, lang: Lang): string {
  if (!iso) return lang === 'pl' ? 'Do ustalenia' : 'To be scheduled'
  return new Date(iso).toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export function statusLabel(status: Status, lang: Lang): string {
  const map = {
    en: { open: 'Open', scheduled: 'Scheduled', resolved: 'Resolved' },
    pl: { open: 'Otwarte', scheduled: 'Zaplanowane', resolved: 'Rozwiązane' },
  }
  return map[lang][status]
}

export function summarize(days: DayPoint[]): Summary {
  const measured = days.filter(day => day.available !== null)
  const available = measured.reduce((sum, day) => sum + (day.available ?? 0), 0)
  const planned = measured.reduce((sum, day) => sum + day.planned, 0)
  const percent = planned === 0 ? null : Math.round((available / planned) * 1000) / 10
  return { available, planned, percent, missing: days.length - measured.length }
}

export function missingNote(missing: number, lang: Lang): string {
  if (missing === 0) return lang === 'pl' ? 'Wszystkie dni mają pomiar dostępności.' : 'Every day has an availability reading.'
  if (lang === 'pl') return `${missing} ${missing === 1 ? 'dzień' : 'dni'} bez pomiaru w tym okresie.`
  return `${missing} ${missing === 1 ? 'day' : 'days'} without measurement in this period.`
}

export function sliceCount(range: Range): { start: number, count: Range } {
  return { start: dayCount - range, count: range }
}

export function machineDays(machine: Machine, range: Range): DayPoint[] {
  const { start } = sliceCount(range)
  return dates.slice(start).map((date, offset) => ({
    date,
    available: machine.available[start + offset],
    planned: plannedMinutes,
  }))
}

export function fleetDays(region: Region, range: Range): DayPoint[] {
  const selected = machines.filter(machine => region === 'all' || machine.region === region)
  const { start } = sliceCount(range)
  return dates.slice(start).map((date, offset) => {
    const index = start + offset
    const measured = selected.filter(machine => machine.available[index] !== null)
    if (measured.length === 0) return { date, available: null, planned: plannedMinutes }
    return {
      date,
      available: measured.reduce((sum, machine) => sum + (machine.available[index] ?? 0), 0),
      planned: measured.length * plannedMinutes,
    }
  })
}

export function dayPercent(day: DayPoint): number | null {
  if (day.available === null) return null
  if (day.planned === 0) return 0
  return Math.round((day.available / day.planned) * 1000) / 10
}

export function chartViewWidth(dayCount: number): number {
  return Math.max(dayCount * 14, 14)
}

export type FleetScope = { kind: 'fleet', region: Region }
export type MachineScope = { kind: 'machine', machineId: string }

export function scopeDays(scope: FleetScope | MachineScope, range: Range): DayPoint[] {
  if (scope.kind === 'fleet') return fleetDays(scope.region, range)
  const machine = machineById(scope.machineId)
  return machine ? machineDays(machine, range) : []
}