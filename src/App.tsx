import { NavLink, Route, Routes } from 'react-router-dom';
import { BookingPage } from './pages/BookingPage';
import { DriverPage } from './pages/DriverPage';
import { DispatcherPage } from './pages/DispatcherPage';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'
      : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
  }`;

export function App() {
  return (
    <div className="min-h-screen bg-slate-100/70">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <NavLink to="/" className="text-2xl font-bold tracking-tight text-slate-900">
              Berlin Dispatch
            </NavLink>
            <p className="text-sm text-slate-500">Digitale Taxi- und Chauffeur-Disposition für die Hauptstadt</p>
          </div>
          <nav className="flex flex-wrap gap-2">
            <NavLink to="/" className={navLinkClass} end>
              Online-Buchung
            </NavLink>
            <NavLink to="/fahrer" className={navLinkClass}>
              Fahrer-Board
            </NavLink>
            <NavLink to="/dispo" className={navLinkClass}>
              Disposition
            </NavLink>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<BookingPage />} />
          <Route path="/fahrer" element={<DriverPage />} />
          <Route path="/dispo" element={<DispatcherPage />} />
        </Routes>
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white/80">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Berlin Dispatch GmbH</p>
          <p>24/7 Leitstelle · Rudower Chaussee 12 · 12489 Berlin · Tel. 030 123 456 78</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
