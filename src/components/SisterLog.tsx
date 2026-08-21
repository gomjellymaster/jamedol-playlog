import type { SisterReview } from '../data/games';
import './SisterLog.css';

interface SisterLogProps {
  sujinReview: SisterReview;
  sisterReview: SisterReview;
}

export default function SisterLog({ sujinReview, sisterReview }: SisterLogProps) {
  return (
    <section className="sister-log fade-in">
      <h2 className="section-title-editorial sister-log-title">SISTER LOG</h2>
      
      <div className="sister-log-grid">
        {/* Sujin Review */}
        <div className="sister-log-col sujin-col">
          <div className="sister-log-header">
            <span className="player-tag-pill meta-label">PLAYER 1</span>
            <span className="sister-rating-num">{sujinReview.rating > 0 ? sujinReview.rating.toFixed(1) : '-'}</span>
          </div>
          
          <h3 className="sister-name">SUJIN</h3>
          
          {sujinReview.quote && (
            <p className="sister-quote">"{sujinReview.quote}"</p>
          )}
          <p className="sister-review-text">{sujinReview.review}</p>
        </div>

        {/* Sister Review */}
        <div className="sister-log-col sister-col">
          <div className="sister-log-header">
            <span className="player-tag-pill meta-label">PLAYER 2</span>
            <span className="sister-rating-num">{sisterReview.rating > 0 ? sisterReview.rating.toFixed(1) : '-'}</span>
          </div>
          
          <h3 className="sister-name">SISTER</h3>
          
          {sisterReview.quote && (
            <p className="sister-quote">"{sisterReview.quote}"</p>
          )}
          <p className="sister-review-text">{sisterReview.review}</p>
        </div>
      </div>
    </section>
  );
}
