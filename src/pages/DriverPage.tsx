import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Ride, RideStatus, useDispatchData } from '../context/DispatchContext';
import { RideStatusBadge } from '../components/RideStatusBadge';

const statusActions: { status: RideStatus; label: string }[] = [
  { status: 'zugewiesen', label: 'Bereit melden' },
  { status: 'unterwegs', label: 'Abfahrt bestätigen' },
  { status: 'abgeschlossen', label: 'Fahrt abgeschlossen' },
];

export function DriverPage() {
  const { drivers, rides, updateRideStatus, updateDriverLocation, isReady } = useDispatchData();
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [locationInput, setLocationInput] = useState({ lat: '', lng: '' });
  const [geoError, setGeoError] = useState<string | null>(null);
  const [isGeoLoading, setIsGeoLoading] = useState(false);

  useEffect(() => {
    if (!selectedDriverId && drivers.length > 0) {
      setSelectedDriverId(drivers[0].id);
    }
  }, [drivers, selectedDriverId]);

  const selectedDriver = useMemo(() => drivers.find((driver) => driver.id === selectedDriverId), [drivers, selectedDriverId]);

  useEffect(() => {
    if (selectedDriver) {
      setLocationInput({
        lat: selectedDriver.location.lat.toFixed(6),
        lng: selectedDriver.location.lng.toFixed(6),
      });
    }
  }, [selectedDriver]);

  const openRides = useMemo(() => rides.filter((ride) => ride.driverId === selectedDriverId && ride.status !== 'abgeschlossen'), [
    rides,
    selectedDriverId,
  ]);
  const completedRides = useMemo(() => rides.filter((ride) => ride.driverId === selectedDriverId && ride.status === 'abgeschlossen'), [
    rides,
    selectedDriverId,
  ]);

  const handleLocationSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDriverId) return;
    const lat = Number(locationInput.lat);
    const lng = Number(locationInput.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      updateDriverLocation(selectedDriverId, { lat, lng });
    }
  };

  const handleStatusChange = (ride: Ride, status: RideStatus) => {
    updateRideStatus(ride.id, status);
  };

  const handleGeolocation = () => {
    if (!selectedDriverId) return;
    if (!('geolocation' in navigator)) {
      setGeoError('Ihr Gerät unterstützt keine Geolokalisierung.');
      return;
    }
    setGeoError(null);
    setIsGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsGeoLoading(false);
        const { latitude, longitude } = position.coords;
        setLocationInput({ lat: latitude.toFixed(6), lng: longitude.toFixed(6) });
        updateDriverLocation(selectedDriverId, { lat: latitude, lng: longitude });
      },
      (error) => {
        setIsGeoLoading(false);
        setGeoError(error.message);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-12">
      <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-md shadow-slate-200/40 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-slate-900">Fahrer-Board</h1>
          <p className="text-sm text-slate-600">
            Behalten Sie offene Fahrten im Blick und aktualisieren Sie Ihren Standort für die Disposition. Die Kartenansicht basiert auf echten OpenStreetMap-Daten; Positionsupdates können über GPS oder manuell gemeldet werden.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-slate-600">
          <label className="flex items-center gap-3">
            <span className="font-medium text-slate-700">Aktives Teammitglied</span>
            <select
              value={selectedDriverId}
              onChange={(event) => setSelectedDriverId(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name} – {driver.vehicle}
                </option>
              ))}
          </select>
        </label>
          {selectedDriver ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span>Aktueller Status</span>
                <span className="font-semibold text-slate-900">{selectedDriver.status.toUpperCase()}</span>
              </div>
              <div className="mt-1">Telefon: {selectedDriver.phone}</div>
            </div>
          ) : null}
        </div>
      </header>

      {!isReady ? (
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 text-center text-sm text-slate-500">
          Live-Daten der Leitstelle werden geladen…
        </div>
      ) : null}

      {selectedDriver ? (
        <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Aktuelle Aufträge</h2>
              <span className="text-sm text-slate-500">{openRides.length} offene Fahrt(en)</span>
            </div>
            <div className="space-y-4">
              {openRides.length === 0 ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-800">
                  Keine offenen Touren. Bitte warten Sie auf neue Zuweisungen der Disposition.
                </div>
              ) : (
                openRides.map((ride) => (
                  <article key={ride.id} className="rounded-xl border border-slate-200 bg-white/90 p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-semibold text-slate-900">{ride.passengerName}</h3>
                      <RideStatusBadge status={ride.status} />
                    </div>
                    <dl className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                      <div>
                        <dt className="font-medium text-slate-500">Abholung</dt>
                        <dd>{ride.pickup.address}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-500">Ziel</dt>
                        <dd>{ride.dropoff.address}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-500">Uhrzeit</dt>
                        <dd>{new Date(ride.scheduledTime).toLocaleString('de-DE')}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-slate-500">Kontakt</dt>
                        <dd>{ride.contactNumber}</dd>
                      </div>
                      {typeof ride.routeDistanceKm === 'number' || typeof ride.routeDurationMin === 'number' ? (
                        <div className="sm:col-span-2">
                          <dt className="font-medium text-slate-500">Route laut Disposition</dt>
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
                    {ride.notes ? <p className="mt-3 text-sm text-slate-500">Hinweis: {ride.notes}</p> : null}
                    <div className="mt-4 flex flex-wrap gap-2 text-sm">
                      {statusActions.map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          onClick={() => handleStatusChange(ride, action.status)}
                          className={`rounded-lg border px-3 py-2 font-medium transition ${
                            ride.status === action.status
                              ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700'
                          }`}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-white/80 p-6">
              <h3 className="text-lg font-semibold text-slate-900">Letzte Fahrten</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {completedRides.length === 0 ? (
                  <li className="text-slate-400">Noch keine abgeschlossenen Fahrten heute.</li>
                ) : (
                  completedRides.slice(0, 5).map((ride) => (
                    <li key={ride.id} className="flex items-center justify-between">
                      <span>
                        {ride.pickup.address} → {ride.dropoff.address}
                      </span>
                      <span>
                        {new Date(ride.scheduledTime).toLocaleTimeString('de-DE', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">Standort aktualisieren</h3>
              <p className="mt-1 text-xs text-slate-500">Bitte melden Sie Änderungen sofort, damit die Disposition Sie korrekt sieht.</p>
              <form className="mt-4 space-y-3" onSubmit={handleLocationSubmit}>
                <label className="flex flex-col text-xs font-medium text-slate-600">
                  Breitengrad
                  <input
                    required
                    name="lat"
                    value={locationInput.lat}
                    onInput={(event) => setLocationInput((prev) => ({ ...prev, lat: event.currentTarget.value }))}
                    className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="flex flex-col text-xs font-medium text-slate-600">
                  Längengrad
                  <input
                    required
                    name="lng"
                    value={locationInput.lng}
                    onInput={(event) => setLocationInput((prev) => ({ ...prev, lng: event.currentTarget.value }))}
                    className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
                >
                  Position senden
                </button>
              </form>
              <button
                type="button"
                onClick={handleGeolocation}
                className="mt-3 w-full rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                disabled={isGeoLoading}
              >
                {isGeoLoading ? 'GPS wird abgefragt…' : 'GPS-Position übernehmen'}
              </button>
              {geoError ? <p className="mt-2 text-xs text-rose-600">{geoError}</p> : null}
            </div>

            <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-5 text-sm text-blue-900">
              <h4 className="text-base font-semibold text-blue-900">Funk-Kanal 2 aktiv</h4>
              <p className="mt-2 text-xs leading-relaxed">
                Bei Problemen mit der App bitte weiterhin über Funk Kanal 2 Rückmeldung an die Disposition geben. Notfallnummer:
                <span className="font-semibold"> 030 987 654 32</span>.
              </p>
            </div>
          </aside>
        </section>
      ) : isReady ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          Keine Fahrer:innen vorhanden. Bitte wenden Sie sich an die Disposition.
        </div>
      ) : null}
    </div>
  );
}
