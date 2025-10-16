import { useMemo } from 'react';
import { RideStatusBadge } from '../components/RideStatusBadge';
import { VehicleMap } from '../components/VehicleMap';
import { Driver, RideStatus, useDispatchData } from '../context/DispatchContext';

const rideStatusOptions: { value: RideStatus; label: string }[] = [
  { value: 'offen', label: 'Offen' },
  { value: 'zugewiesen', label: 'Zugewiesen' },
  { value: 'unterwegs', label: 'Unterwegs' },
  { value: 'abgeschlossen', label: 'Abgeschlossen' },
];

const driverStatusLabel: Record<Driver['status'], string> = {
  frei: 'Frei',
  eingeteilt: 'Eingeteilt',
  unterwegs: 'Unterwegs',
};

export function DispatcherPage() {
  const { rides, drivers, assignDriver, updateRideStatus } = useDispatchData();

  const stats = useMemo(() => {
    const total = rides.length;
    const open = rides.filter((ride) => ride.status === 'offen').length;
    const assigned = rides.filter((ride) => ride.status === 'zugewiesen').length;
    const inProgress = rides.filter((ride) => ride.status === 'unterwegs').length;
    const done = rides.filter((ride) => ride.status === 'abgeschlossen').length;
    return { total, open, assigned, inProgress, done };
  }, [rides]);

  const handleAssign = (rideId: string, driverId: string) => {
    assignDriver(rideId, driverId);
  };

  const handleStatusChange = (rideId: string, status: RideStatus) => {
    updateRideStatus(rideId, status);
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12">
      <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-lg shadow-slate-200/40 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Disposition Cockpit</h1>
          <p className="text-sm text-slate-600">Steuern Sie Fahrten, Fahrer:innen und Kommunikation in Echtzeit.</p>
        </div>
        <div className="grid gap-4 text-sm text-slate-600 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
            <p className="text-xs uppercase tracking-wider text-slate-500">Gesamt</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-center">
            <p className="text-xs uppercase tracking-wider text-blue-600">Offen</p>
            <p className="mt-1 text-2xl font-semibold text-blue-700">{stats.open}</p>
            <p className="mt-2 text-[11px] text-blue-700/70">Zugewiesen: {stats.assigned}</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center">
            <p className="text-xs uppercase tracking-wider text-amber-600">Unterwegs</p>
            <p className="mt-1 text-2xl font-semibold text-amber-700">{stats.inProgress}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
            <p className="text-xs uppercase tracking-wider text-emerald-600">Abgeschlossen</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-700">{stats.done}</p>
          </div>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[3fr,2fr]">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Aktive Fahrten</h2>
            <span className="text-xs uppercase tracking-widest text-slate-500">Letzte Aktualisierung: gerade eben</span>
          </div>
          <div className="space-y-4">
            {rides.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-800">
                Keine Fahrten vorhanden. Eingehende Online-Buchungen erscheinen automatisch hier.
              </div>
            ) : (
              rides.map((ride) => (
                <article key={ride.id} className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{ride.passengerName}</h3>
                      <p className="text-xs text-slate-500">Angelegt: {new Date(ride.createdAt).toLocaleTimeString('de-DE')}</p>
                    </div>
                    <RideStatusBadge status={ride.status} />
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-2">
                    <div>
                      <dt className="font-medium text-slate-500">Abholung</dt>
                      <dd>{ride.pickupAddress}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Ziel</dt>
                      <dd>{ride.dropoffAddress}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Abfahrtszeit</dt>
                      <dd>{new Date(ride.scheduledTime).toLocaleString('de-DE')}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Kontakt</dt>
                      <dd>{ride.contactNumber}</dd>
                    </div>
                  </dl>
                  {ride.notes ? <p className="mt-3 text-sm text-slate-500">Bemerkung: {ride.notes}</p> : null}
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <label className="flex flex-col text-xs font-medium text-slate-600">
                      Fahrer:in zuweisen
                      <select
                        value={ride.driverId ?? ''}
                        onChange={(event) => handleAssign(ride.id, event.target.value)}
                        className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="">Noch nicht zugewiesen</option>
                        {drivers.map((driver) => (
                          <option key={driver.id} value={driver.id}>
                            {driver.name} – {driver.vehicle}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col text-xs font-medium text-slate-600">
                      Status setzen
                      <select
                        value={ride.status}
                        onChange={(event) => handleStatusChange(ride.id, event.target.value as RideStatus)}
                        className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      >
                        {rideStatusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Fahrer:innen Übersicht</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {drivers.map((driver) => (
                <li key={driver.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <p className="font-semibold text-slate-900">{driver.name}</p>
                    <p className="text-xs text-slate-500">{driver.vehicle}</p>
                    <p className="text-xs text-slate-500">Tel: {driver.phone}</p>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p>{driverStatusLabel[driver.status]}</p>
                    <p>
                      Lat: {driver.location.lat.toFixed(3)}
                      <br />Lng: {driver.location.lng.toFixed(3)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
            <VehicleMap drivers={drivers} />
          </div>
        </aside>
      </section>
    </div>
  );
}
