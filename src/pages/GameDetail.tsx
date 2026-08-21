import { useParams, Link } from 'react-router-dom';
import { gamesData } from '../data/games';
import PlayTogether from '../components/PlayTogether';
import SisterLog from '../components/SisterLog';
import './GameDetail.css';

export default function GameDetail() {
  const { id } = useParams<{ id: string }>();
  const game = gamesData.find(g => g.id === id);

  if (!game) {
    return (
      <div className="page-wrapper detail-error-page fade-in">
        <h2 className="headline-md">GAME NOT FOUND</h2>
        <p className="body-lg" style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
          요청하신 게임 기록이 아카이브에 존재하지 않습니다.
        </p>
        <Link to="/games" className="btn btn-primary" style={{ marginTop: '2rem' }}>
          RETURN TO ARCHIVE
        </Link>
      </div>
    );
  }

  return (
    <div className="page-wrapper detail-page fade-in">
      {/* Back button */}
      <div className="detail-back-nav">
        <Link to="/games" className="back-link meta-label">
          &larr; BACK TO ARCHIVE
        </Link>
      </div>

      {/* Header section */}
      <div className="detail-header-section">
        <h1 className="display-lg detail-title">{game.title}</h1>
        <p className="detail-subtitle">{game.subtitle}</p>
      </div>

      {/* Editorial Split Layout */}
      <div className="detail-grid-layout">
        {/* Left Side (Cover & Stats) */}
        <aside className="detail-sidebar">
          <div className="detail-cover-wrapper">
            <img 
              src={game.coverImage} 
              alt={game.title} 
              className="detail-cover-img"
            />
            <div className="detail-cover-overlay"></div>
          </div>
          
          <div className="detail-stats-wrapper">
            <PlayTogether info={game.playTogether} />
          </div>
        </aside>

        {/* Right Side (Content, Moments, Reviews) */}
        <main className="detail-content">
          {/* THE VIBE */}
          <section className="detail-vibe-section">
            <h3 className="section-title-editorial vibe-title">THE VIBE</h3>
            <blockquote className="vibe-blockquote">
              {game.vibe}
            </blockquote>
          </section>

          {/* OUR MOMENTS */}
          {game.moments && game.moments.length > 0 && (
            <section className="detail-moments-section">
              <h3 className="section-title-editorial moments-title">OUR MOMENTS</h3>
              <div className="moments-detail-grid">
                {game.moments.map((moment) => (
                  <div key={moment.id} className="moment-detail-card">
                    <div className="moment-detail-img-wrapper">
                      <img 
                        src={moment.screenshotUrl} 
                        alt={moment.caption} 
                        className="moment-detail-img"
                      />
                    </div>
                    <div className="moment-detail-meta">
                      <span className="moment-detail-date meta-label">{moment.date}</span>
                      {moment.playerTag && (
                        <span className="tag moment-detail-tag">{moment.playerTag}</span>
                      )}
                    </div>
                    <p className="moment-detail-caption">"{moment.caption}"</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SISTER LOG */}
          <div className="detail-sister-log-wrapper">
            <SisterLog 
              sujinReview={game.sujinReview} 
              sisterReview={game.sisterReview} 
            />
          </div>
        </main>
      </div>
    </div>
  );
}
