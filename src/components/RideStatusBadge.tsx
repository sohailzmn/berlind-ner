import { RideStatus } from '../context/DispatchContext';

const statusStyles: Record<RideStatus, string> = {
  offen: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  zugewiesen: 'bg-blue-100 text-blue-800 border-blue-200',
  unterwegs: 'bg-amber-100 text-amber-900 border-amber-200',
  abgeschlossen: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const statusLabel: Record<RideStatus, string> = {
  offen: 'Offen',
  zugewiesen: 'Zugewiesen',
  unterwegs: 'Unterwegs',
  abgeschlossen: 'Abgeschlossen',
};

export function RideStatusBadge({ status }: { status: RideStatus }) {
  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}>{statusLabel[status]}</span>;
}
