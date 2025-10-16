import { FormEvent, useState } from 'react';
import { DispatchError, useDispatchData } from '../context/DispatchContext';

interface FormState {
  passengerName: string;
  contactNumber: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledTime: string;
  passengers: number;
  notes: string;
}

const getDefaultScheduledTime = () => new Date(Date.now() + 15 * 60000).toISOString().slice(0, 16);

export function BookingForm() {
  const { addRide, isReady } = useDispatchData();
  const [formState, setFormState] = useState<FormState>({
    passengerName: '',
    contactNumber: '',
    pickupAddress: '',
    dropoffAddress: '',
    scheduledTime: getDefaultScheduledTime(),
    passengers: 1,
    notes: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.currentTarget;
    setFormState((prev) => ({
      ...prev,
      [name]: name === 'passengers' ? Number(value) : value,
    }));
    if (status !== 'idle') {
      setStatus('idle');
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setStatus('loading');
      await addRide({
        ...formState,
        scheduledTime: new Date(formState.scheduledTime).toISOString(),
        notes: formState.notes.trim() || undefined,
      });
      setStatus('success');
      setFormState((prev) => ({
        ...prev,
        passengerName: '',
        contactNumber: '',
        pickupAddress: '',
        dropoffAddress: '',
        scheduledTime: getDefaultScheduledTime(),
        passengers: 1,
        notes: '',
      }));
    } catch (error) {
      console.error(error);
      setStatus('error');

      if (error instanceof DispatchError) {
        switch (error.code) {
          case 'geocode_rate_limit':
            setErrorMessage(
              'Der OpenStreetMap-Geokodierungsdienst ist gerade ausgelastet. Bitte versuchen Sie es in ein paar Minuten erneut.',
            );
            break;
          case 'geocode_no_result':
            setErrorMessage('Wir konnten die angegebene Adresse nicht finden. Bitte prüfen Sie Ihre Eingaben.');
            break;
          default:
            setErrorMessage(
              error.details
                ? `${error.message} (${error.details})`
                : `${error.message} Bitte überprüfen Sie die Adresse und versuchen Sie es erneut.`,
            );
        }
        return;
      }

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Ihre Anfrage konnte nicht verarbeitet werden. Bitte versuchen Sie es erneut.',
      );
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50">
      <h2 className="text-2xl font-semibold text-slate-900">Fahrt online buchen</h2>
      <p className="mt-2 text-sm text-slate-500">
        Ihre Anfrage landet direkt in unserer Disposition. Sie erhalten innerhalb weniger Minuten eine Bestätigung.
      </p>

      {status === 'success' ? (
        <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Vielen Dank! Ihre Fahrt wurde erfolgreich übermittelt und erscheint nun bei unserer Disposition.
        </div>
      ) : null}
      {status === 'error' && errorMessage ? (
        <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{errorMessage}</div>
      ) : null}

      <form className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <label className="flex flex-col text-sm font-medium text-slate-600">
          Name des Fahrgasts
          <input
            required
            name="passengerName"
            value={formState.passengerName}
            onInput={handleChange}
            placeholder="Max Mustermann"
            className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="flex flex-col text-sm font-medium text-slate-600">
          Telefonnummer
          <input
            required
            name="contactNumber"
            value={formState.contactNumber}
            onInput={handleChange}
            placeholder="z. B. +49 30 123456"
            className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="flex flex-col text-sm font-medium text-slate-600 md:col-span-2">
          Abholadresse
          <input
            required
            name="pickupAddress"
            value={formState.pickupAddress}
            onInput={handleChange}
            placeholder="Straße, Hausnummer, Stadt"
            className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="flex flex-col text-sm font-medium text-slate-600 md:col-span-2">
          Zieladresse
          <input
            required
            name="dropoffAddress"
            value={formState.dropoffAddress}
            onInput={handleChange}
            placeholder="Straße, Hausnummer, Stadt"
            className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="flex flex-col text-sm font-medium text-slate-600">
          Abfahrtszeit
          <input
            required
            type="datetime-local"
            name="scheduledTime"
            value={formState.scheduledTime}
            onInput={handleChange}
            className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="flex flex-col text-sm font-medium text-slate-600">
          Personenanzahl
          <input
            required
            min={1}
            max={6}
            type="number"
            name="passengers"
            value={formState.passengers}
            onInput={handleChange}
            className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="flex flex-col text-sm font-medium text-slate-600 md:col-span-2">
          Besondere Wünsche (optional)
          <textarea
            name="notes"
            value={formState.notes}
            onInput={handleChange}
            rows={3}
            placeholder="z. B. Kindersitz, Gepäck, Mehrsprachigkeit"
            className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <button
          type="submit"
          disabled={status === 'loading' || !isReady}
          className="mt-2 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-400"
        >
          {status === 'loading' ? 'Übermittlung läuft…' : 'Fahrt anfragen'}
        </button>
      </form>
      {!isReady ? <p className="mt-4 text-xs text-slate-400">Die Leitstellen-Daten werden geladen…</p> : null}
    </div>
  );
}
