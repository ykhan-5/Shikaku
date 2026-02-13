-- Puzzles table: one puzzle per day
CREATE TABLE puzzles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'expert')),
  grid_size TEXT NOT NULL,
  grid_data JSONB NOT NULL,
  solution_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Daily scores: one submission per device per day
CREATE TABLE daily_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  device_hash TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT 'Anonymous',
  time_ms INTEGER NOT NULL CHECK (time_ms > 0),
  hints_used INTEGER NOT NULL DEFAULT 0,
  solution_data JSONB NOT NULL,
  start_token TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(date, device_hash)
);

-- Points leaderboard
CREATE TABLE points (
  device_hash TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT 'Anonymous',
  total_points INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT now()
);

-- Email subscribers
CREATE TABLE email_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  unsubscribe_token TEXT NOT NULL DEFAULT gen_random_uuid()::text
);

-- RPC function to add points
CREATE OR REPLACE FUNCTION add_points(
  p_device_hash TEXT,
  p_display_name TEXT,
  p_points INTEGER
) RETURNS VOID AS $$
BEGIN
  INSERT INTO points (device_hash, display_name, total_points, last_updated)
  VALUES (p_device_hash, p_display_name, p_points, now())
  ON CONFLICT (device_hash) DO UPDATE SET
    total_points = points.total_points + p_points,
    display_name = p_display_name,
    last_updated = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
