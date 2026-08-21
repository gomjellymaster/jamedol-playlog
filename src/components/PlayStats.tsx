import './PlayStats.css';

export default function PlayStats() {
  return (
    <section className="play-stats fade-in">
      <div className="stats-grid">
        <div className="stat-item">
          <span className="stat-number">24</span>
          <span className="stat-label meta-label">PLAYED</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">18</span>
          <span className="stat-label meta-label">CLEARED</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">7</span>
          <span className="stat-label meta-label">FAVORITES</span>
        </div>
      </div>
    </section>
  );
}
