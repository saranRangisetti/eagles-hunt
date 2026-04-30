import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Sidebar } from './Sidebar';
// Vite resolves `?inline` to a string of the compiled CSS — injected into Shadow DOM
import SIDEBAR_CSS from './styles.css?inline';

export function mountSidebar(): { unmount: () => void } {
  // Avoid double-mount
  if (document.getElementById('eh-sidebar-host')) {
    return { unmount: () => {} };
  }

  const host = document.createElement('div');
  host.id = 'eh-sidebar-host';
  host.style.position = 'fixed';
  host.style.zIndex = '2147483646';
  host.style.top = '0';
  host.style.right = '0';
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  const styleEl = document.createElement('style');
  styleEl.textContent = SIDEBAR_CSS;

  const mountEl = document.createElement('div');
  mountEl.style.pointerEvents = 'auto';

  shadow.appendChild(styleEl);
  shadow.appendChild(mountEl);

  const root = createRoot(mountEl);
  root.render(
    <StrictMode>
      <Sidebar onClose={() => host.remove()} />
    </StrictMode>,
  );

  return {
    unmount: () => {
      root.unmount();
      host.remove();
    },
  };
}
