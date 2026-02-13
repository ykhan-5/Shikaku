CREATE INDEX idx_puzzles_date ON puzzles(date);
CREATE INDEX idx_daily_scores_date ON daily_scores(date);
CREATE INDEX idx_daily_scores_device ON daily_scores(device_hash);
CREATE INDEX idx_daily_scores_ranking ON daily_scores(date, time_ms ASC);
CREATE INDEX idx_points_total ON points(total_points DESC);
