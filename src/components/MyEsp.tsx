import "./MyEsp.css";

type Lang = "en" | "pl";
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
      title: "Follow the request through to resolution",
      text: "The customer tracks SR-042 in Portal. After the visit, they can see that the issue is resolved and read the service report for their machine.",
    },
    pl: {
      role: "Klient",
      title: "Sprawdzenie wyniku naprawy",
      text: "W aplikacji Portal klient śledzi zgłoszenie SR-042. Po wizycie widzi, że problem został rozwiązany, i może przeczytać raport serwisowy.",
    },
    icon: "M3 4h18v16H3z M3 9h18 M9 9v11",
  },
] as const;

type Step = (typeof steps)[number];

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

function Illustration({ step, lang }: { step: Step; lang: Lang }) {
  const pl = lang === "pl";
  const quality = pl ? "Jakość cięcia" : "Cut quality";
  const days = pl ? ["Pon", "Wt", "Śr", "Czw", "Pt"] : ["Mon", "Tue", "Wed", "Thu", "Fri"];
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
        {step.id === "main" && (
          <div className="esp-body">
            <small>{pl ? "Kalendarz serwisu · Maj" : "Service calendar · May"}</small>
            <div className="esp-week">
              {days.map((day, i) => (
                <span key={day}>{day}<b>{12 + i}</b></span>
              ))}
            </div>
            <div className="esp-event"><b>09:30</b> Laser 02 · {pl ? "Wizyta serwisowa" : "Site visit"}</div>
          </div>
        )}
        {step.id === "portal" && (
          <div className="esp-body">
            <small>Laser 02 · {quality}</small>
            <strong className="esp-status">{pl ? "Rozwiązano" : "Resolved"}</strong>
            <div className="esp-report">
              <Icon path="M5 2h10l4 4v16H5z M14 2v6h5 M9 12h6 M9 16h4" />
              {pl ? "Raport serwisowy" : "Service report"} <small>PDF</small>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyEsp({ lang }: { lang: Lang }) {
  const pl = lang === "pl";

  return (
    <div className="esp-flow">
      <div className="esp-caption">SR-042 <span>{pl ? "Fikcyjne zgłoszenie · Widoki poglądowe" : "Fictional service request · Illustrative views"}</span></div>
      <nav className="esp-nav" aria-label={pl ? "Przebieg zgłoszenia serwisowego SR-042" : "Follow service request SR-042"}>
        {steps.map((step, i) => (
          <a key={step.id} id={step.id} href={`#${step.id}`}
            aria-controls={`esp-${step.id}`}>
            <span>0{i + 1}</span>
            <b>{step.name}</b>
            <small>{step[lang].role}</small>
          </a>
        ))}
      </nav>
      <div aria-live="polite" aria-atomic="true">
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
  );
}
