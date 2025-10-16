import { BookingForm } from '../components/BookingForm';

const features = [
  {
    title: '24/7 erreichbar',
    description: 'Unsere Leitstelle überwacht die Stadt rund um die Uhr und vermittelt Aufträge in Sekunden.',
  },
  {
    title: 'Professionelle Fahrer:innen',
    description: 'Mehrsprachige Chauffeure mit exzellenten Ortskenntnissen und modernen Fahrzeugen.',
  },
  {
    title: 'Transparente Kommunikation',
    description: 'Sie erhalten sofort eine Bestätigung inklusive Statusupdates per SMS oder E-Mail.',
  },
];

export function BookingPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-12">
      <section className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-blue-700">
            Taxi Disposition Berlin
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Ihr digitales Schaltzentrum für zuverlässige Mobilität
          </h1>
          <p className="text-lg text-slate-600">
            Mit der Online-Buchung gelangt Ihre Fahrt direkt in die Disposition. Unsere Flotte ist sofort informiert, Ihre Kund:innen
            erhalten eine Bestätigung und Sie behalten jederzeit den Überblick.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{feature.description}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-900">
            Telefonische Vorbestellungen sind weiterhin unter <span className="font-semibold">030 123 456 78</span> möglich.
          </div>
        </div>
        <BookingForm />
      </section>

      <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white/70 p-10 shadow-lg shadow-slate-200/40 lg:grid-cols-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">So funktioniert die digitale Disposition</h2>
          <p className="mt-3 text-sm text-slate-600">
            Dank vernetzter Systeme landet jede Online-Anfrage parallel bei Fahrerin, Fahrer und Leitstelle. Statusänderungen
            werden in Echtzeit synchronisiert.
          </p>
        </div>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500">Für Kund:innen</h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li>⏱️ Schnelle Buchung mit bevorzugter Abfahrtszeit</li>
            <li>📨 Automatische Bestätigung und Rückruf-Service</li>
            <li>🧾 Übersichtliche Zusammenfassung für Geschäftskunden</li>
          </ul>
        </div>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500">Für Unternehmen</h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li>🛡️ DSGVO-konforme Verarbeitung sensibler Kontaktdaten</li>
            <li>📊 Exportfunktionen für Monatsabrechnungen</li>
            <li>🚀 Individuelle Priorisierung bei Stammkund:innen</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
