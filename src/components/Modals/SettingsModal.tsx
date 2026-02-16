import { useEffect, useState } from 'react';
import styles from './SettingsModal.module.css';

function getStoredTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return (localStorage.getItem('shikaku-theme') as 'light' | 'dark') ?? 'light';
}

function applyTheme(theme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('shikaku-theme', theme);
}

interface SettingsModalProps {
  onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const [isDark, setIsDark] = useState(() => getStoredTheme() === 'dark');

  useEffect(() => {
    applyTheme(isDark ? 'dark' : 'light');
  }, [isDark]);

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h2 className={styles.title}>Settings</h2>

        <div className={styles.row}>
          <div>
            <div className={styles.rowLabel}>Dark Mode</div>
            <div className={styles.rowDescription}>Easier on the eyes at night</div>
          </div>
          <label className={styles.toggle}>
            <input
              className={styles.toggleInput}
              type="checkbox"
              checked={isDark}
              onChange={(e) => setIsDark(e.target.checked)}
            />
            <span className={styles.toggleTrack} />
          </label>
        </div>
      </div>
    </div>
  );
}

// Initialize theme on app load
export function initTheme() {
  const theme = getStoredTheme();
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', theme);
  }
}
