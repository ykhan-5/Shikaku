import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameLayout } from '../components/Layout/GameLayout';
import { Header } from '../components/Header/Header';
import { Board } from '../components/Board/Board';
import { Controls } from '../components/Controls/Controls';
import { CompletionModal } from '../components/Modals/CompletionModal';
import { useGameStore } from '../stores/gameStore';
import { useTimer } from '../hooks/useTimer';
import { generatePuzzle } from '../engine/generator';
import { generateShareText, shareResult } from '../utils/share';
import { DAILY_DIFFICULTY_SCHEDULE } from '../engine/types';
import type { Difficulty } from '../engine/types';

function getTodaysDifficulty(): Difficulty {
  const day = new Date().getDay();
  return DAILY_DIFFICULTY_SCHEDULE[day];
}

export function DailyPage() {
  const navigate = useNavigate();
  const puzzle = useGameStore((s) => s.puzzle);
  const isComplete = useGameStore((s) => s.isComplete);
  const hintsUsed = useGameStore((s) => s.hintsUsed);
  const setPuzzle = useGameStore((s) => s.setPuzzle);
  const timer = useTimer();
  const [showModal, setShowModal] = useState(false);

  // Generate daily puzzle on mount
  useEffect(() => {
    const difficulty = getTodaysDifficulty();
    // TODO: Replace with server fetch in Phase 6
    const newPuzzle = generatePuzzle(difficulty);
    newPuzzle.date = new Date().toISOString().split('T')[0];
    setPuzzle(newPuzzle, 'daily');
    timer.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stop timer on completion
  useEffect(() => {
    if (isComplete && timer.isRunning) {
      timer.stop();
      setShowModal(true);
    }
  }, [isComplete, timer]);

  const rectangles = useGameStore((s) => s.rectangles);

  const handleShare = useCallback(() => {
    if (!puzzle) return;
    const diffLabel = puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);
    const text = generateShareText(
      puzzle.date ?? '',
      diffLabel,
      timer.elapsed,
      hintsUsed,
      rectangles,
      puzzle.gridSize,
    );
    shareResult(text);
  }, [puzzle, timer.elapsed, hintsUsed, rectangles]);

  if (!puzzle) {
    return (
      <GameLayout
        header={<Header title="Shikaku" />}
        board={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-secondary)' }}>Loading...</div>}
        controls={<div />}
      />
    );
  }

  const difficultyLabel = puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);

  return (
    <>
      <GameLayout
        header={
          <Header
            title="Shikaku"
            subtitle={difficultyLabel}
            timer={timer.formatted}
          />
        }
        board={<Board puzzle={puzzle} />}
        controls={<Controls />}
      />
      {showModal && (
        <CompletionModal
          timeMs={timer.elapsed}
          difficulty={difficultyLabel}
          hintsUsed={hintsUsed}
          onShare={handleShare}
          onPractice={() => navigate('/practice')}
          onViewLeaderboard={() => navigate('/leaderboard')}
        />
      )}
    </>
  );
}
