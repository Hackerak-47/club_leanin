import React, { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

const EVENT = 'themechange';

const subscribe = (callback) => {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
};

const isDarkNow = () => document.documentElement.classList.contains('dark');

const setTheme = (dark) => {
  document.documentElement.classList.toggle('dark', dark);
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
  window.dispatchEvent(new Event(EVENT));
};

const ThemeToggle = ({ className = '' }) => {
  const dark = useSyncExternalStore(subscribe, isDarkNow);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={() => setTheme(!dark)}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-dark bg-light-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-brand focus-visible:ring-offset-2 ${className}`}
    >
      <span
        className={`grid h-6 w-6 place-items-center rounded-full bg-pink-brand text-white transition-transform duration-200 ${dark ? 'translate-x-[1.6rem]' : 'translate-x-0.5'}`}
      >
        {dark ? <Moon size={14} /> : <Sun size={14} />}
      </span>
    </button>
  );
};

export default ThemeToggle;