import { callFunction, isBackendAvailable } from './api';

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  timeMs: number;
  hintsUsed: number;
}

export interface SeasonEntry {
  rank: number;
  displayName: string;
  totalPoints: number;
}

export async function fetchLeaderboard(
  date?: string,
): Promise<LeaderboardEntry[]> {
  if (!isBackendAvailable()) return [];

  const params: Record<string, string> = {};
  if (date) params.date = date;

  const data = await callFunction<{
    scores: LeaderboardEntry[];
  }>('leaderboard', { params });

  return data.scores;
}

export async function fetchSeasonLeaderboard(): Promise<SeasonEntry[]> {
  if (!isBackendAvailable()) return [];

  const data = await callFunction<{
    leaders: SeasonEntry[];
  }>('season');

  return data.leaders;
}
