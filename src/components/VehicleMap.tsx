import { Driver } from '../context/DispatchContext';

const LAT_RANGE = { min: 52.49, max: 52.55 };
const LNG_RANGE = { min: 13.35, max: 13.46 };

const normalise = (value: number, min: number, max: number) => {
  const clamped = Math.min(Math.max(value, min), max);
  return ((clamped - min) / (max - min)) * 100;
};

export function VehicleMap({ drivers }: { drivers: Driver[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Live-Standorte</h3>
        <p className="text-xs text-slate-500">Positionsdaten werden simuliert und alle 5 Minuten aktualisiert.</p>
      </div>
      <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-100 via-white to-slate-200">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px,rgba(148,163,184,0.25)_1px,transparent_0)] bg-[size:32px_32px]" />
        <div className="absolute inset-0">
          {drivers.map((driver) => {
            const top = `${100 - normalise(driver.location.lat, LAT_RANGE.min, LAT_RANGE.max)}%`;
            const left = `${normalise(driver.location.lng, LNG_RANGE.min, LNG_RANGE.max)}%`;

            return (
              <div
                key={driver.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ top, left }}
              >
                <div className="rounded-full bg-blue-600/90 px-3 py-1 text-xs font-semibold text-white shadow-lg shadow-blue-500/40">
                  {driver.name.split(' ')[0]}
                </div>
                <div className="mt-1 rounded-lg border border-white/60 bg-white/80 px-2 py-1 text-[10px] text-slate-600 shadow">
                  {driver.vehicle}
                  <br />
                  {driver.status === 'unterwegs' ? '🚕 Unterwegs' : driver.status === 'eingeteilt' ? '🗂️ Eingeteilt' : '✅ Frei'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
