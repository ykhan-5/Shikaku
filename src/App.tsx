import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DailyPage } from './pages/DailyPage';
import { PracticePage } from './pages/PracticePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DailyPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}
