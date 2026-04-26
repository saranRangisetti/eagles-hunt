import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="p-8">
      <h1 className="text-2xl font-bold">Eagles Hunt — booting</h1>
    </div>
  </StrictMode>,
);
