import { Link } from 'react-router-dom';
import { gamesData } from '../data/games';
import { Heart } from 'lucide-react';
import './Favorites.css';

export default function Favorites() {
  // Let's filter the specific favorite games requested:
  // Little Nightmares II, It Takes Two, Reanimal, Overcooked 2
  const favoriteIds = ['little-nightmares-2', 'it-takes-two', 'reanimal', 'overcooked-2'];
  const favoriteGames = gamesData.filter(game => favoriteIds.includes(game.id));

  return (
    <section className="our-favorites fade-in">
      <div className="favorites-header">
        <h2 className="section-title-editorial">OUR FAVORITES</h2>
        <p className="favorites-subtitle">둘 다 다시 하고 싶은 게임</p>
      </div>

      <div className="favorites-grid">
        {favoriteGames.map(game => (
          <Link key={game.id} to={`/games/${game.id}`} className="favorite-card-link">
            <div className="favorite-card">
              <div className="favorite-img-wrapper">
                <img 
                  src={game.coverImage} 
                  alt={game.title} 
                  className="favorite-img"
                  loading="lazy"
                />
                <div className="favorite-heart-badge">
                  <Heart size={16} fill="var(--accent)" stroke="var(--accent)" />
                </div>
                <div className="favorite-overlay"></div>
              </div>
              <h3 className="favorite-title">{game.title}</h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
