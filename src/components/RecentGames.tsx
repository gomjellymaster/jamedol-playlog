import { Link } from 'react-router-dom';
import { gamesData } from '../data/games';
import GameCard from './GameCard';
import './RecentGames.css';

export default function RecentGames() {
  // Sort games by last played date or just grab the ones that are recently played
  const recentGames = [...gamesData]
    .sort((a, b) => new Date(b.lastPlayed.replace(/\./g, '-')).getTime() - new Date(a.lastPlayed.replace(/\./g, '-')).getTime())
    .slice(0, 3);

  return (
    <section className="recent-games fade-in">
      <div className="section-header">
        <h2 className="section-title-editorial">RECENTLY PLAYED</h2>
        <Link to="/games" className="view-all-link meta-label">
          VIEW ALL &rarr;
        </Link>
      </div>

      <div className="recent-games-grid">
        {recentGames.map(game => (
          <div key={game.id} className="recent-game-col">
            <GameCard game={game} aspectRatio="poster" />
          </div>
        ))}
      </div>
    </section>
  );
}
