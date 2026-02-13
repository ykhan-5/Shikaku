import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from './DesktopAd.module.css';

interface DesktopAdProps {
  slot: string;
}

/**
 * Desktop-only ad component.
 * Only renders (and loads ad scripts) on screens >= 1024px.
 * On mobile, this component returns null and loads nothing.
 */
export function DesktopAd({ slot }: DesktopAdProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  // Don't render or load anything on mobile
  if (!isDesktop) return null;

  return (
    <div className={styles.adContainer} data-ad-slot={slot}>
      <div className={styles.placeholder}>
        <span className={styles.label}>Ad</span>
      </div>
    </div>
  );
}
