import { Link } from 'react-router-dom';
import type { Game } from '../data/games';
import './GameCard.css';

interface GameCardProps {
  game: Game;
  aspectRatio?: 'poster' | 'cinematic';
}

export default function GameCard({ game, aspectRatio = 'poster' }: GameCardProps) {
  const getStatusClass = (status: string) => {
    switch (status) {
      case 'CLEARED':
        return 'tag-status completed';
      case 'CURRENTLY PLAYING':
      case 'IN PROGRESS':
        return 'tag-status playing';
      case 'DROPPED':
        return 'tag-status dropped';
      default:
        return 'tag-status';
    }
  };

  return (
    <Link to={`/games/${game.id}`} className="card-game-link">
      <article className="card-game">
        <div className={`card-game-img-wrapper ${aspectRatio === 'cinematic' ? 'cinematic' : ''}`}>
          <span className={getStatusClass(game.status)}>
            {game.status}
          </span>
          <img 
            src={game.coverImage} 
            alt={game.title} 
            className="card-game-img"
            loading="lazy"
          />
          <div className="card-game-overlay"></div>
        </div>

        <div className="card-game-content">
          <h3 className="card-game-title">{game.title}</h3>
          
          <div className="card-game-ratings">
            <div className="rating-item">
              <span className="rating-label meta-label">SUJIN:</span>
              <span className="rating-value">{game.sujinReview.rating > 0 ? game.sujinReview.rating.toFixed(1) : '-'}</span>
            </div>
            <div className="rating-item">
              <span className="rating-label meta-label">SISTER:</span>
              <span className="rating-value">{game.sisterReview.rating > 0 ? game.sisterReview.rating.toFixed(1) : '-'}</span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
