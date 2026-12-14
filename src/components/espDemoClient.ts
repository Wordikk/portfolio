import {
  type Lang,
  type Range,
  type Region,
  type DayPoint,
  type FleetScope,
  type MachineScope,
  customerMachines,
  chartViewWidth,
  formatDay,
  formatPercent,
  machineById,
  requests,
  scopeDays,
  summarize,
  dayPercent,
} from './myEspDemo'

function fleetHeading(region: Region, lang: Lang): string {
  const map = {
    en: { north: 'North region fleet', south: 'South region fleet', all: 'All regions fleet' },
    pl: { north: 'Flota regionu północ', south: 'Flota regionu południe', all: 'Flota wszystkich regionów' },
  } as const
  return map[lang][region]
}

function barMarkup(day: DayPoint, lang: Lang): string {
  const value = dayPercent(day)
  const height = value === null ? 4 : Math.max(6, Math.round((value / 100) * 72))
  const label = formatDay(day.date, lang)
  const title = value === null
    ? (lang === 'pl' ? `${label}: brak pomiaru` : `${label}: no measurement`)
    : `${label}: ${formatPercent(value, lang)}`
  if (value === null) {
    return `<rect class="esp-chart-bar esp-chart-bar--missing" data-date="${day.date}" width="12" height="${height}" rx="2"><title>${title}</title></rect>`
  }
  if (value === 0) {
    return `<rect class="esp-chart-bar esp-chart-bar--zero" data-date="${day.date}" width="12" height="${height}" rx="2"><title>${title}</title></rect>`
  }
  return `<rect class="esp-chart-bar" data-date="${day.date}" width="12" height="${height}" rx="2" fill="var(--esp-blue)"><title>${title}</title></rect>`
}

function layoutBars(bars: Element) {
  let x = 0
  for (const child of bars.children) {
    const bar = child as SVGRectElement
    bar.setAttribute('x', String(x))
    bar.setAttribute('y', String(80 - Number(bar.getAttribute('height'))))
    x += 14
  }
}

function updateAvailability(root: HTMLElement, lang: Lang) {
  const range = Number(root.querySelector<HTMLSelectElement>('[data-esp-range]')?.value ?? '30') as Range
  const scopeKind = root.dataset.espScopeKind as 'fleet' | 'machine'
  const scope: FleetScope | MachineScope = scopeKind === 'machine'
    ? {
      kind: 'machine',
      machineId: root.querySelector<HTMLSelectElement>('[data-esp-machine]')?.value ?? customerMachines[0]?.id ?? 'l02',
    }
    : {
      kind: 'fleet',
      region: (root.querySelector<HTMLSelectElement>('[data-esp-region]')?.value ?? 'north') as Region,
    }

  const days = scopeDays(scope, range)
  const summary = summarize(days)
  const percent = root.querySelector('[data-esp-summary-percent]')
  const note = root.querySelector('[data-esp-summary-note]')
  const bars = root.querySelector('[data-esp-bars]')
  const table = root.querySelector('[data-esp-table-body]')
  const status = root.querySelector('[data-esp-chart-status]')
  const chart = root.querySelector('.esp-chart')

  if (percent) percent.textContent = formatPercent(summary.percent, lang)
  if (note) {
    const missing = summary.missing
    note.textContent = missing
      ? (lang === 'pl' ? `${missing} dni bez pomiaru w tym okresie.` : `${missing} days without measurement in this period.`)
      : (lang === 'pl' ? 'Wszystkie dni mają pomiar dostępności.' : 'Every day has an availability reading.')
  }
  if (status) {
    status.textContent = lang === 'pl'
      ? `Wykres zaktualizowany: ${formatPercent(summary.percent, lang)} dostępności za ${range} dni.`
      : `Chart updated: ${formatPercent(summary.percent, lang)} availability over ${range} days.`
  }
  if (chart) chart.setAttribute('viewBox', `0 0 ${chartViewWidth(days.length)} 88`)
  if (bars) {
    bars.innerHTML = days.map(day => barMarkup(day, lang)).join('')
    layoutBars(bars)
  }
  if (table) {
    table.innerHTML = days.map(day => {
      const value = dayPercent(day)
      const cell = value === null
        ? (lang === 'pl' ? 'Brak pomiaru' : 'No measurement')
        : formatPercent(value, lang)
      return `<tr><th scope="row">${formatDay(day.date, lang)}</th><td>${cell}</td></tr>`
    }).join('')
  }

  if (scope.kind === 'fleet') {
    const heading = root.querySelector('[data-esp-heading]')
    if (heading) heading.textContent = fleetHeading(scope.region, lang)
  }
}

function updateRequests(root: HTMLElement, lang: Lang) {
  const status = root.querySelector<HTMLSelectElement>('[data-esp-request-status]')?.value ?? 'all'
  const region = root.querySelector<HTMLSelectElement>('[data-esp-region]')?.value ?? 'north'
  const list = root.querySelector('[data-esp-request-list]')
  const empty = root.querySelector<HTMLElement>('[data-esp-request-empty]')
  if (!list || !empty) return

  const visible = requests.filter(request => {
    if (region !== 'all' && request.region !== region) return false
    if (status !== 'all' && request.status !== status) return false
    return true
  })

  for (const row of list.querySelectorAll<HTMLElement>('[data-request-id]')) {
    const show = visible.some(request => request.id === row.dataset.requestId)
    row.hidden = !show
  }
  empty.hidden = visible.length > 0
  empty.textContent = lang === 'pl'
    ? 'Brak zgłoszeń dla wybranych filtrów.'
    : 'No requests match the selected filters.'
}

function updatePortalChrome(root: HTMLElement, lang: Lang) {
  const machineId = root.querySelector<HTMLSelectElement>('[data-esp-machine]')?.value ?? 'l02'
  const machine = machineById(machineId)
  const label = root.querySelector('[data-esp-machine-label]')
  if (label && machine) label.textContent = machine.name

  const report = root.querySelector<HTMLDetailsElement>('[data-esp-report-details]')
  const empty = root.querySelector<HTMLElement>('[data-esp-report-empty]')
  const hasStory = machineId === 'l02'
  if (report) report.hidden = !hasStory
  if (empty) {
    empty.hidden = hasStory
    empty.textContent = lang === 'pl'
      ? 'Ta maszyna nie ma raportu w tym przykładzie.'
      : 'This machine has no report in the example.'
  }
}

export function wireEspDemos(flow: HTMLElement) {
  const lang = (document.documentElement.lang === 'pl' ? 'pl' : 'en') as Lang
  flow.classList.add('is-ready')

  for (const dashboard of flow.querySelectorAll<HTMLElement>('[data-esp-dashboard]')) {
    dashboard.addEventListener('change', () => {
      if (dashboard.dataset.espView === 'main') {
        updateAvailability(dashboard, lang)
        updateRequests(dashboard, lang)
      }
      if (dashboard.dataset.espView === 'portal') {
        updateAvailability(dashboard, lang)
        updatePortalChrome(dashboard, lang)
      }
    })
  }
}