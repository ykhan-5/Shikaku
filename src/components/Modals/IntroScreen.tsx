import { useState } from "react";
import styles from "./IntroScreen.module.css";

interface IntroScreenProps {
  onStart: () => void;
}

export function IntroScreen({ onStart }: IntroScreenProps) {
  const [showDemo, setShowDemo] = useState(false);

  return (
    <div className={styles.backdrop}>
      <div className={styles.card}>
        <h1 className={styles.title}>Shikaku</h1>
        <p className={styles.subtitle}>Daily puzzle challenge</p>

        <div className={styles.rules}>
          <div className={styles.rule}>
            <span className={styles.ruleNumber}>1</span>
            <span>
              Divide the grid into rectangles by dragging across cells.
            </span>
          </div>
          <div className={styles.rule}>
            <span className={styles.ruleNumber}>2</span>
            <span>Each rectangle must contain exactly one number.</span>
          </div>
          <div className={styles.rule}>
            <span className={styles.ruleNumber}>3</span>
            <span>That number must equal the area of its rectangle.</span>
          </div>
        </div>

        {showDemo && (
          <div className={styles.demoContainer}>
            {/* Try mp4 first, gif fallback — user has both in assets */}
            <video
              className={styles.demoMedia}
              src="/assets/board.mp4"
              autoPlay
              loop
              muted
              playsInline
              onError={(e) => {
                // If mp4 fails, swap to gif
                const video = e.currentTarget;
                const img = document.createElement("img");
                img.src = "/assets/demo.gif";
                img.className = styles.demoMedia;
                img.alt = "How to play Shikaku";
                video.replaceWith(img);
              }}
            />
          </div>
        )}

        <div className={styles.actions}>
          <button className={styles.playBtn} onClick={onStart}>
            Play
          </button>
          {!showDemo && (
            <button
              className={styles.explainBtn}
              onClick={() => setShowDemo(true)}
            >
              Show me how
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
