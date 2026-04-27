import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useAuth } from './lib/auth';
import { createTrpcClient, trpc } from './lib/trpc';
import { router } from './router';
import './styles.css';

function App() {
  const init = useAuth((s) => s.init);
  const loading = useAuth((s) => s.loading);
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() => createTrpcClient());

  useEffect(() => {
    init();
  }, [init]);

  if (loading) return <div className="p-8">Loading…</div>;

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </trpc.Provider>
  );
}

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('No #root element');
createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
