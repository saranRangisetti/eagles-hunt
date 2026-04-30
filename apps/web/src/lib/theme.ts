import { create } from 'zustand';

type Theme = 'dark' | 'light';

interface ThemeState {
  theme: Theme;
  toggle: () => void;
  set: (t: Theme) => void;
}

const STORAGE_KEY = 'eh.theme';

function applyTheme(theme: Theme) {
  document.body.dataset.theme = theme;
}

export const useTheme = create<ThemeState>((set) => ({
  theme: 'dark',
  toggle() {
    set((s) => {
      const next: Theme = s.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEY, next);
      applyTheme(next);
      return { theme: next };
    });
  },
  set(t) {
    localStorage.setItem(STORAGE_KEY, t);
    applyTheme(t);
    set({ theme: t });
  },
}));

export function initTheme() {
  const stored = (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? 'dark';
  applyTheme(stored);
  useTheme.setState({ theme: stored });
}
