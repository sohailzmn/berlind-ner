import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { DispatchProvider } from './context/DispatchContext';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root-Element wurde nicht gefunden.');
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <DispatchProvider>
        <App />
      </DispatchProvider>
    </BrowserRouter>
  </StrictMode>,
);
