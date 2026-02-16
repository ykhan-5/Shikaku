import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameLayout } from '../components/Layout/GameLayout';
import { Header } from '../components/Header/Header';
import { Board } from '../components/Board/Board';
import { Controls } from '../components/Controls/Controls';
import { CompletionModal } from '../components/Modals/CompletionModal';
import { PauseOverlay } from '../components/Modals/PauseOverlay';
import { HelpModal } from '../components/Modals/HelpModal';
import { SettingsModal } from '../components/Modals/SettingsModal';
import { useGameStore } from '../stores/gameStore';
import { useTimer } from '../hooks/useTimer';
import { generatePuzzle } from '../engine/generator';
import type { Difficulty } from '../engine/types';
import { DIFFICULTY_CONFIG } from '../engine/types';
import styles from './PracticePage.module.css';

export function PracticePage() {
  const navigate = useNavigate();
  const puzzle = useGameStore((s) => s.puzzle);
  const isComplete = useGameStore((s) => s.isComplete);
  const hintsUsed = useGameStore((s) => s.hintsUsed);
  const setPuzzle = useGameStore((s) => s.setPuzzle);
  const placeRectangle = useGameStore((s) => s.placeRectangle);
  const timer = useTimer();
  const [showModal, setShowModal] = useState(false);
  const [showPicker, setShowPicker] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const startPuzzle = useCallback(
    (difficulty: Difficulty) => {
      const newPuzzle = generatePuzzle(difficulty);
      setPuzzle(newPuzzle, 'practice');

      // Auto-place all clues with value 1
      for (const clue of newPuzzle.clues) {
        if (clue.value === 1) {
          placeRectangle(
            { row: clue.row, col: clue.col },
            { row: clue.row, col: clue.col },
          );
        }
      }

      setShowPicker(false);
      setShowModal(false);
      timer.reset();
      timer.start();
    },
    [setPuzzle, placeRectangle, timer],
  );

  // Stop timer on completion
  if (isComplete && timer.isRunning) {
    timer.stop();
    if (!showModal) setShowModal(true);
  }

  if (showPicker || !puzzle) {
    return (
      <GameLayout
        header={<Header title="Practice" />}
        board={
          <div className={styles.picker}>
            <h2 className={styles.pickerTitle}>Choose Difficulty</h2>
            <div className={styles.pickerGrid}>
              {(Object.entries(DIFFICULTY_CONFIG) as [Difficulty, typeof DIFFICULTY_CONFIG[Difficulty]][]).map(
                ([key, config]) => (
                  <button
                    key={key}
                    className={styles.difficultyBtn}
                    onClick={() => startPuzzle(key)}
                  >
                    <span className={styles.diffLabel}>{config.label}</span>
                  </button>
                ),
              )}
            </div>
            <button
              className={styles.backBtn}
              onClick={() => navigate('/')}
            >
              Back to Daily
            </button>
          </div>
        }
        controls={<div />}
      />
    );
  }

  const difficultyLabel =
    puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);

  return (
    <>
      <GameLayout
        header={
          <Header
            title="Practice"
            subtitle={difficultyLabel}
            timer={timer.formatted}
            onPause={!isComplete ? () => { timer.pause(); setIsPaused(true); } : undefined}
            onHelp={() => {
              if (!isComplete && timer.isRunning) timer.pause();
              setShowHelp(true);
            }}
            onSettings={() => {
              if (!isComplete && timer.isRunning) timer.pause();
              setShowSettings(true);
            }}
          />
        }
        board={<Board puzzle={puzzle} />}
        controls={<Controls />}
      />
      {isPaused && (
        <PauseOverlay onResume={() => { timer.resume(); setIsPaused(false); }} />
      )}
      {showHelp && (
        <HelpModal
          onClose={() => {
            setShowHelp(false);
            if (!isComplete && !isPaused) timer.resume();
          }}
        />
      )}
      {showSettings && (
        <SettingsModal
          onClose={() => {
            setShowSettings(false);
            if (!isComplete && !isPaused) timer.resume();
          }}
        />
      )}
      {showModal && (
        <CompletionModal
          timeMs={timer.elapsed}
          difficulty={difficultyLabel}
          hintsUsed={hintsUsed}
          onShare={() => {}}
          onPractice={() => startPuzzle(puzzle.difficulty)}
          onViewLeaderboard={() => navigate('/')}
        />
      )}
    </>
  );
}
