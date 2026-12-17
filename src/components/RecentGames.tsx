import { Link } from 'react-router-dom';
import { gamesData } from '../data/games';
import GameCard from './GameCard';
import type { Game as LibraryGame } from '../lib/supabase';
import './RecentGames.css';

export default function RecentGames() {
  const recentGames = [...gamesData].sort((a, b) => new Date(b.lastPlayed.replace(/\./g, '-')).getTime() - new Date(a.lastPlayed.replace(/\./g, '-')).getTime()).slice(0, 3);
  return <section className="recent-games fade-in">
    <div className="section-header"><h2 className="section-title-editorial">RECENTLY PLAYED</h2><Link to="/library" className="view-all-link meta-label">VIEW ALL &rarr;</Link></div>
    <div className="recent-games-grid">{recentGames.map((game) => <div key={game.id} className="recent-game-col"><GameCard game={{
      id: game.id, title: game.title, cover_path: null, cover_url: game.coverImage, genre: game.genre, platform: game.playTogether.platform,
      description: game.vibe, recommended_by: 'SUJIN', recommendation_reason: '', status: game.status === 'IN PROGRESS' || game.status === 'CURRENTLY PLAYING' ? 'PLAYING' : game.status === 'CLEARED' ? 'CLEARED' : 'WANT_TO_PLAY',
      created_by: null, created_at: new Date(game.lastPlayed.replace(/\./g, '-')).toISOString(), updated_at: new Date(game.lastPlayed.replace(/\./g, '-')).toISOString(),
    } as LibraryGame} compact /></div>)}</div>
  </section>;
}
