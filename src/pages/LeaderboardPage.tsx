import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LeaderboardTable } from '../components/Leaderboard/LeaderboardTable';
import { PointsTable } from '../components/Leaderboard/PointsTable';
import {
  fetchLeaderboard,
  fetchSeasonLeaderboard,
  type LeaderboardEntry,
  type SeasonEntry,
} from '../services/leaderboard';
import styles from './LeaderboardPage.module.css';

type Tab = 'today' | 'season';

export function LeaderboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('today');
  const [todayEntries, setTodayEntries] = useState<LeaderboardEntry[]>([]);
  const [seasonEntries, setSeasonEntries] = useState<SeasonEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (activeTab === 'today') {
      fetchLeaderboard()
        .then(setTodayEntries)
        .catch(() => setTodayEntries([]))
        .finally(() => setLoading(false));
    } else {
      fetchSeasonLeaderboard()
        .then(setSeasonEntries)
        .catch(() => setSeasonEntries([]))
        .finally(() => setLoading(false));
    }
  }, [activeTab]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>
        <h1 className={styles.title}>Leaderboard</h1>
        <div style={{ width: 60 }} />
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'today' ? styles.active : ''}`}
          onClick={() => setActiveTab('today')}
        >
          Today
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'season' ? styles.active : ''}`}
          onClick={() => setActiveTab('season')}
        >
          Season
        </button>
      </div>

      <div className={styles.content}>
        {activeTab === 'today' ? (
          <LeaderboardTable entries={todayEntries} loading={loading} />
        ) : (
          <PointsTable entries={seasonEntries} loading={loading} />
        )}
      </div>
    </div>
  );
}
