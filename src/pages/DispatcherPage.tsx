import { FormEvent, useMemo, useState } from 'react';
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

interface DriverFormState {
  name: string;
  phone: string;
  vehicle: string;
  baseAddress: string;
}

export function DispatcherPage() {
  const { rides, drivers, assignDriver, updateRideStatus, addDriver, isReady } = useDispatchData();
  const [driverForm, setDriverForm] = useState<DriverFormState>({
    name: '',
    phone: '',
    vehicle: '',
    baseAddress: '',
  });
  const [driverStatusState, setDriverStatusState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [driverMessage, setDriverMessage] = useState<string | null>(null);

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

  const handleDriverChange = (event: FormEvent<HTMLInputElement>) => {
    const { name, value } = event.currentTarget;
    setDriverForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddDriver = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setDriverStatusState('loading');
      await addDriver({
        name: driverForm.name,
        phone: driverForm.phone,
        vehicle: driverForm.vehicle,
        baseAddress: driverForm.baseAddress.trim() || undefined,
      });
      setDriverStatusState('success');
      setDriverMessage('Fahrer:in wurde hinzugefügt und erscheint sofort im Live-Board.');
      setDriverForm({ name: '', phone: '', vehicle: '', baseAddress: '' });
    } catch (error) {
      console.error(error);
      setDriverStatusState('error');
      setDriverMessage(
        error instanceof Error
          ? error.message
          : 'Fahrer:in konnte nicht angelegt werden. Bitte versuchen Sie es erneut.',
      );
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12">
      <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-lg shadow-slate-200/40 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Disposition Cockpit</h1>
          <p className="text-sm text-slate-600">
            Steuerzentrale für eingehende Online-Buchungen, Fahrer:inneneinsatz und Live-Tracking auf Basis echter OpenStreetMap-Daten.
          </p>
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

      {!isReady ? (
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 text-center text-sm text-slate-500">
          Live-Daten werden geladen und mit OpenStreetMap synchronisiert…
        </div>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[3fr,2fr]">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Aktive Fahrten</h2>
            <span className="text-xs uppercase tracking-widest text-slate-500">Letzte Aktualisierung: {new Date().toLocaleTimeString('de-DE')}</span>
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
                      <p className="text-xs text-slate-500">
                        Angelegt: {new Date(ride.createdAt).toLocaleTimeString('de-DE')} · {ride.passengers} Mitfahrer:innen
                      </p>
                    </div>
                    <RideStatusBadge status={ride.status} />
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-2">
                    <div>
                      <dt className="font-medium text-slate-500">Abholung</dt>
                      <dd>
                        {ride.pickup.address}
                        <span className="block text-xs text-slate-400">
                          Lat {ride.pickup.coordinates.lat.toFixed(4)} · Lng {ride.pickup.coordinates.lng.toFixed(4)}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Ziel</dt>
                      <dd>
                        {ride.dropoff.address}
                        <span className="block text-xs text-slate-400">
                          Lat {ride.dropoff.coordinates.lat.toFixed(4)} · Lng {ride.dropoff.coordinates.lng.toFixed(4)}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Abfahrtszeit</dt>
                      <dd>{new Date(ride.scheduledTime).toLocaleString('de-DE')}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Kontakt</dt>
                      <dd>{ride.contactNumber}</dd>
                    </div>
                    {typeof ride.routeDistanceKm === 'number' || typeof ride.routeDurationMin === 'number' ? (
                      <div className="md:col-span-2">
                        <dt className="font-medium text-slate-500">Route (OSRM)</dt>
                        <dd>
                          {typeof ride.routeDistanceKm === 'number'
                            ? `${ride.routeDistanceKm.toFixed(1)} km`
                            : null}
                          {typeof ride.routeDistanceKm === 'number' && typeof ride.routeDurationMin === 'number'
                            ? ' · '
                            : null}
                          {typeof ride.routeDurationMin === 'number'
                            ? `ca. ${Math.round(ride.routeDurationMin)} Minuten`
                            : null}
                        </dd>
                      </div>
                    ) : null}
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
                      Lat: {driver.location.lat.toFixed(4)}
                      <br />Lng: {driver.location.lng.toFixed(4)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Neues Teammitglied</h2>
            <p className="mt-1 text-xs text-slate-500">
              Fahrzeuge können per Adresse (wird via Nominatim geokodiert) platziert werden. Ohne Adresse wird eine Position innerhalb Berlins simuliert.
            </p>
            <form className="mt-4 space-y-3" onSubmit={handleAddDriver}>
              <input
                required
                name="name"
                value={driverForm.name}
                onInput={handleDriverChange}
                placeholder="Name"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <input
                required
                name="phone"
                value={driverForm.phone}
                onInput={handleDriverChange}
                placeholder="Telefon"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <input
                required
                name="vehicle"
                value={driverForm.vehicle}
                onInput={handleDriverChange}
                placeholder="Fahrzeug (z. B. Mercedes E-Klasse)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <input
                name="baseAddress"
                value={driverForm.baseAddress}
                onInput={handleDriverChange}
                placeholder="Standortadresse (optional)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="submit"
                disabled={driverStatusState === 'loading'}
                className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-500"
              >
                {driverStatusState === 'loading' ? 'Speichere…' : 'Fahrer:in anlegen'}
              </button>
            </form>
            {driverMessage ? (
              <p
                className={`mt-3 text-xs ${
                  driverStatusState === 'error' ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {driverMessage}
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
            <VehicleMap drivers={drivers} rides={rides} />
          </div>
        </aside>
      </section>
    </div>
  );
}
