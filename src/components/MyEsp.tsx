import "./MyEsp.css"
import {
  type Lang,
  type Range,
  type Region,
  type DayPoint,
  customerMachines,
  fleetDays,
  formatDay,
  formatPercent,
  formatVisit,
  machineById,
  machineDays,
  missingNote,
  requests,
  statusLabel,
  storyRequest,
  summarize,
  dayPercent,
  chartViewWidth,
} from "./myEspDemo"

const steps = [
  {
    id: "desktop",
    name: "Desktop",
    en: {
      role: "Machine operator",
      title: "Report an issue at the machine",
      text: "In Desktop, the operator opens a service request for Laser 02 and adds a note about the rough edges.",
    },
    pl: {
      role: "Operator maszyny",
      title: "Zgłoszenie problemu przy maszynie",
      text: "W aplikacji Desktop operator tworzy zgłoszenie dla maszyny Laser 02 i dodaje notatkę o nierównych krawędziach.",
    },
    icon: "M3 4h18v12H3z M12 16v4 M8 20h8",
  },
  {
    id: "link",
    name: "Link",
    en: {
      role: "Background sync",
      title: "Send the request to service",
      text: "Desktop passes SR-042 to Link on the same machine. Link syncs the request with the cloud in the background.",
    },
    pl: {
      role: "Synchronizacja w tle",
      title: "Przekazanie zgłoszenia do serwisu",
      text: "Desktop przekazuje zgłoszenie SR-042 do usługi Link na tej samej maszynie. Link synchronizuje zgłoszenie z chmurą w tle.",
    },
    icon: "M3 8h17l-4-4 M21 16H4l4 4",
  },
  {
    id: "main",
    name: "Main",
    en: {
      role: "Service team",
      title: "Plan a service visit",
      text: "A coordinator reviews SR-042 in Main, assigns a technician and schedules a visit to investigate the cut quality.",
    },
    pl: {
      role: "Zespół serwisowy",
      title: "Planowanie wizyty serwisowej",
      text: "W aplikacji Main koordynator przegląda zgłoszenie SR-042, wyznacza serwisanta i ustala termin wizyty, by sprawdzić jakość cięcia.",
    },
    icon: "M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M9 15l2 2 4-4",
  },
  {
    id: "portal",
    name: "Portal",
    en: {
      role: "Customer",
      title: "Follow the request until the issue is resolved",
      text: "The customer tracks SR-042 in Portal. After the visit, they can see that the issue is resolved and read the service report for their machine.",
    },
    pl: {
      role: "Klient",
      title: "Sprawdzenie wyniku naprawy",
      text: "W aplikacji Portal klient śledzi zgłoszenie SR-042. Po wizycie widzi, że problem został rozwiązany, i może przeczytać raport serwisowy.",
    },
    icon: "M3 4h18v16H3z M3 9h18 M9 9v11",
  },
] as const

type Step = (typeof steps)[number]

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  )
}

const barClassFor = (value: number | null) => {
  if (value === null) return "esp-chart-bar esp-chart-bar--missing"
  if (value === 0) return "esp-chart-bar esp-chart-bar--zero"
  return "esp-chart-bar"
}

const barTitleFor = (day: DayPoint, lang: Lang) => {
  const value = dayPercent(day)
  const label = formatDay(day.date, lang)
  if (value === null) return lang === "pl" ? `${label}: brak pomiaru` : `${label}: no measurement`
  return `${label}: ${formatPercent(value, lang)}`
}

function ChartBars({ days, lang }: { days: DayPoint[], lang: Lang }) {
  return (
    <g data-esp-bars>
      {days.map((day, index) => {
        const value = dayPercent(day)
        const height = value === null ? 4 : Math.max(6, Math.round((value / 100) * 72))
        return (
          <rect
            key={day.date}
            className={barClassFor(value)}
            data-date={day.date}
            x={index * 14}
            y={80 - height}
            width={12}
            height={height}
            rx={2}
            fill={value !== null && value !== 0 ? "var(--esp-blue)" : undefined}
          >
            <title>{barTitleFor(day, lang)}</title>
          </rect>
        )
      })}
    </g>
  )
}

function AvailabilityBlock({
  lang,
  days,
  heading,
  chartId,
}: {
  lang: Lang
  days: DayPoint[]
  heading: string
  chartId: string
}) {
  const pl = lang === "pl"
  const summary = summarize(days)

  return (
    <section className="esp-availability" aria-labelledby={chartId}>
      <div className="esp-availability-head">
        <h4 id={chartId} data-esp-heading={chartId.startsWith("esp-main") ? "" : undefined}>{heading}</h4>
        <p className="esp-kpi">
          <span data-esp-summary-percent>{formatPercent(summary.percent, lang)}</span>
          <small data-esp-summary-note>{missingNote(summary.missing, lang)}</small>
        </p>
      </div>
      <svg className="esp-chart" viewBox={`0 0 ${chartViewWidth(days.length)} 88`} role="img" aria-labelledby={chartId}>
        <ChartBars days={days} lang={lang} />
      </svg>
      <p className="esp-sr" data-esp-chart-status aria-live="polite" />
      <div className="esp-table-wrap">
        <table className="esp-table">
          <caption>{pl ? "Dostępność dzień po dniu" : "Daily availability"}</caption>
          <thead>
            <tr>
              <th scope="col">{pl ? "Dzień" : "Day"}</th>
              <th scope="col">{pl ? "Dostępność" : "Availability"}</th>
            </tr>
          </thead>
          <tbody data-esp-table-body>
            {days.map(day => {
              const value = dayPercent(day)
              const cell = value === null
                ? (pl ? "Brak pomiaru" : "No measurement")
                : formatPercent(value, lang)
              return (
                <tr key={day.date}>
                  <th scope="row">{formatDay(day.date, lang)}</th>
                  <td>{cell}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function MainDashboard({ lang }: { lang: Lang }) {
  const pl = lang === "pl"
  const range: Range = 30
  const region: Region = "north"
  const days = fleetDays(region, range)

  return (
    <div
      className="esp-demo esp-demo-main"
      data-esp-dashboard
      data-esp-view="main"
      data-esp-scope-kind="fleet"
    >
      <div className="esp-sheet esp-sheet-wide">
        <div className="esp-bar">
          <Icon path={steps[2].icon} />
          MyESP Main
          <span>{pl ? "Koordynator serwisu" : "Service coordinator"}</span>
        </div>
        <div className="esp-body esp-dash">
          <small>{pl ? "Stan przed wizytą SR-042" : "Before the SR-042 visit"}</small>
          <p className="esp-preset">
            {pl ? "Północ" : "North"}
            {" · "}
            {pl ? "30 dni" : "30 days"}
            {" · "}
            {formatPercent(summarize(days).percent, lang)}
          </p>
          <fieldset className="esp-filters">
            <legend>{pl ? "Filtry listy zgłoszeń" : "Request list filters"}</legend>
            <label>
              {pl ? "Region" : "Region"}
              <select data-esp-region defaultValue="north" name="region">
                <option value="north">{pl ? "Północ" : "North"}</option>
                <option value="south">{pl ? "Południe" : "South"}</option>
                <option value="all">{pl ? "Wszystkie" : "All"}</option>
              </select>
            </label>
            <label>
              {pl ? "Status" : "Status"}
              <select data-esp-request-status defaultValue="all" name="requestStatus">
                <option value="all">{pl ? "Wszystkie" : "All"}</option>
                <option value="open">{statusLabel("open", lang)}</option>
                <option value="scheduled">{statusLabel("scheduled", lang)}</option>
                <option value="resolved">{statusLabel("resolved", lang)}</option>
              </select>
            </label>
          </fieldset>
          <div className="esp-requests" data-esp-request-list aria-label={pl ? "Zgłoszenia serwisowe" : "Service requests"}>
            {requests.map(request => {
              const machine = machineById(request.machineId)
              const open = request === storyRequest
              return (
                <details
                  key={request.id}
                  className="esp-request"
                  data-request-id={request.id}
                  data-status={request.status}
                  data-region={request.region}
                  hidden={request.region === "south"}
                  open={open}
                >
                  <summary>
                    <b>{request.id}</b>
                    <span>{machine?.name}</span>
                    <em>{statusLabel(request.status, lang)}</em>
                  </summary>
                  <dl>
                    <div>
                      <dt>{pl ? "Przypisany serwisant" : "Assigned technician"}</dt>
                      <dd>{request.technician ?? (pl ? "Nieprzypisany" : "Unassigned")}</dd>
                    </div>
                    <div>
                      <dt>{pl ? "Wizyta" : "Visit"}</dt>
                      <dd>{formatVisit(request.visit, lang)}</dd>
                    </div>
                    <div>
                      <dt>{pl ? "Opis" : "Summary"}</dt>
                      <dd>{request === storyRequest
                        ? (pl ? "Nierówna krawędź na trzech ostatnich detalach." : "Rough edge on the last three parts.")
                        : (pl ? "Zgłoszenie utrzymaniowe." : "Routine maintenance request.")}</dd>
                    </div>
                  </dl>
                </details>
              )
            })}
          </div>
          <p className="esp-empty" data-esp-request-empty hidden>
            {pl ? "Brak zgłoszeń dla wybranych filtrów." : "No requests match the selected filters."}
          </p>
          <fieldset className="esp-filters esp-filters-inline">
            <legend>{pl ? "Dostępność floty" : "Fleet availability"}</legend>
            <label>
              {pl ? "Okres" : "Range"}
              <select data-esp-range defaultValue="30" name="range">
                <option value="7">{pl ? "7 dni" : "7 days"}</option>
                <option value="30">{pl ? "30 dni" : "30 days"}</option>
              </select>
            </label>
          </fieldset>
          <AvailabilityBlock
            lang={lang}
            days={days}
            heading={pl ? "Flota regionu północ" : "North region fleet"}
            chartId="esp-main-chart"
          />
        </div>
      </div>
    </div>
  )
}

function PortalDashboard({ lang }: { lang: Lang }) {
  const pl = lang === "pl"
  const machine = customerMachines[0]
  const range: Range = 30
  const days = machine ? machineDays(machine, range) : []

  return (
    <div
      className="esp-demo esp-demo-portal"
      data-esp-dashboard
      data-esp-view="portal"
      data-esp-scope-kind="machine"
    >
      <div className="esp-sheet esp-sheet-wide">
        <div className="esp-bar">
          <Icon path={steps[3].icon} />
          MyESP Portal
          <span data-esp-machine-label>Laser 02</span>
        </div>
        <div className="esp-body esp-dash">
          <p className="esp-preset">
            {machine?.name ?? "Laser 02"}
            {" · "}
            {pl ? "30 dni" : "30 days"}
            {" · "}
            {formatPercent(summarize(days).percent, lang)}
          </p>
          <fieldset className="esp-filters">
            <legend>{pl ? "Maszyna klienta" : "Customer machine"}</legend>
            <label>
              {pl ? "Laser" : "Laser"}
              <select data-esp-machine defaultValue="l02" name="machine">
                {customerMachines.map(item => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
            <label>
              {pl ? "Okres" : "Range"}
              <select data-esp-range defaultValue="30" name="range">
                <option value="7">{pl ? "7 dni" : "7 days"}</option>
                <option value="30">{pl ? "30 dni" : "30 days"}</option>
              </select>
            </label>
          </fieldset>
          <AvailabilityBlock
            lang={lang}
            days={days}
            heading={pl ? "Dostępność maszyny" : "Machine availability"}
            chartId="esp-portal-chart"
          />
          <div className="esp-story" data-esp-story>
            <section className="esp-timeline" aria-label={pl ? "Postęp SR-042" : "SR-042 progress"}>
              <h4>SR-042</h4>
              <small>{pl ? "Stan po wizycie SR-042" : "After the SR-042 visit"}</small>
              <ol>
                <li><b>{pl ? "Zgłoszono" : "Submitted"}</b><span>{formatVisit("2024-05-12T14:20", lang)}</span></li>
                <li><b>{pl ? "Wizyta serwisowa" : "Service visit"}</b><span>{formatVisit(storyRequest.visit, lang)}</span></li>
                <li><b>{statusLabel("resolved", lang)}</b><span>{pl ? "Wymieniono dyszę, potwierdzono jakość cięcia." : "Nozzle replaced, cut quality confirmed."}</span></li>
              </ol>
            </section>
            <details className="esp-report-details" data-esp-report-details>
              <summary>
                <Icon path="M5 2h10l4 4v16H5z M14 2v6h5 M9 12h6 M9 16h4" />
                {pl ? "Raport serwisowy (symulacja)" : "Service report (simulation)"}
                <small>PDF</small>
              </summary>
              <p data-esp-report-body>
                {pl
                  ? `Wizyta 14.05.2024: wymieniono dyszę, skorygowano parametry cięcia i wykonano próbne detale. Dostępność Laser 02 w ostatnich 30 dniach: ${formatPercent(summarize(days).percent, lang)}.`
                  : `Visit on 14 May 2024: nozzle replaced, cut parameters adjusted and test parts completed. Laser 02 availability over the last 30 days: ${formatPercent(summarize(days).percent, lang)}.`}
              </p>
            </details>
          </div>
          <p className="esp-empty" data-esp-report-empty hidden />
        </div>
      </div>
    </div>
  )
}

function Illustration({ step, lang }: { step: Step, lang: Lang }) {
  const pl = lang === "pl"
  const quality = pl ? "Jakość cięcia" : "Cut quality"
  if (step.id === "main") return <MainDashboard lang={lang} />
  if (step.id === "portal") return <PortalDashboard lang={lang} />
  return (
    <div className="esp-stage" aria-hidden="true">
      <div className="esp-sheet">
        <div className="esp-bar">
          <Icon path={step.icon} />
          MyESP {step.name}
          <span>SR-042</span>
        </div>
        {step.id === "desktop" && (
          <div className="esp-body">
            <small>Laser 02 · {pl ? "Nowe zgłoszenie" : "New request"}</small>
            <strong>{quality}</strong>
            <div className="esp-note">{pl ? "Nierówna krawędź na trzech ostatnich detalach." : "Rough edge on the last three parts."}</div>
            <div className="esp-status">{pl ? "Zgłoszenie wysłane" : "Request submitted"}</div>
          </div>
        )}
        {step.id === "link" && (
          <div className="esp-body esp-sync">
            <div className="esp-route">
              <Icon path={steps[0].icon} />
              <i />
              <Icon path="M5 2h10l4 4v16H5z M14 2v6h5 M9 12h6 M9 16h4" />
              <i />
              <Icon path="M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13.5 1A4.5 4.5 0 0 1 18 19Z" />
            </div>
            <strong>{pl ? "Zsynchronizowano" : "Sync complete"}</strong>
            <small>Laser 02 → {pl ? "Serwis" : "Service team"}</small>
          </div>
        )}
      </div>
    </div>
  )
}

export default function MyEsp({ lang }: { lang: Lang }) {
  const pl = lang === "pl"

  return (
    <div className="esp-flow">
      <div className="esp-caption">
        SR-042{" "}
        <span>
          {pl ? "Fikcyjne zgłoszenie · symulacja interfejsu" : "Fictional request · interface simulation"}
        </span>
      </div>
      <nav className="esp-nav" aria-label={pl ? "Przebieg zgłoszenia serwisowego SR-042" : "Follow service request SR-042"}>
        {steps.map((step, i) => (
          <a key={step.id} id={step.id} href={`#${step.id}`} aria-controls={`esp-${step.id}`}>
            <span>0{i + 1}</span>
            <b>{step.name}</b>
            <small>{step[lang].role}</small>
          </a>
        ))}
      </nav>
      <div>
        {steps.map((step, i) => (
          <div key={step.id} id={`esp-${step.id}`} className="esp-panel">
            <div className="esp-copy">
              <div className="esp-label"><Icon path={step.icon} /> MyESP {step.name}</div>
              <h3>{step[lang].title}</h3>
              <p>{step[lang].text}</p>
              <a href={`#${steps[(i + 1) % steps.length].id}`}>
                {i === steps.length - 1
                  ? (pl ? "Od początku ↺" : "Start again ↺")
                  : `${pl ? "Dalej" : "Next"}: ${steps[i + 1].name} →`}
              </a>
            </div>
            <Illustration step={step} lang={lang} />
          </div>
        ))}
      </div>
    </div>
  )
}