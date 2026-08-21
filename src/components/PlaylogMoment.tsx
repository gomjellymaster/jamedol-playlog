import './PlaylogMoment.css';

interface MomentItem {
  gameTitle: string;
  gameId: string;
  screenshotUrl: string;
  date: string;
  caption: string;
  playerTag?: string;
  isLarge?: boolean;
}

export default function PlaylogMoment() {
  // We can curate 2 notable moments for the Home Page
  const featuredMoments: MomentItem[] = [
    {
      gameId: 'little-nightmares-2',
      gameTitle: 'Little Nightmares II',
      screenshotUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
      date: '2026.08.15',
      caption: '여기서 둘 다 소리 지름 ㅋㅋ',
      playerTag: 'BOTH',
      isLarge: true
    },
    {
      gameId: 'elden-ring',
      gameTitle: 'Elden Ring',
      screenshotUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=600&auto=format&fit=crop',
      date: '2026.08.15',
      caption: 'First time seeing Limgrave... we just sat there for 5 minutes.',
      playerTag: 'BOTH',
      isLarge: false
    }
  ];

  return (
    <section className="our-moments fade-in">
      <div className="moments-intro">
        <h2 className="section-title-editorial">OUR MOMENTS</h2>
        <p className="moments-desc">게임을 플레이하면서 남긴 특별한 순간들.</p>
      </div>

      <div className="scrapbook-layout">
        {featuredMoments.map((moment, idx) => (
          <div 
            key={idx} 
            className={`scrapbook-item ${moment.isLarge ? 'item-large' : 'item-small'}`}
          >
            <div className="scrapbook-frame">
              <img 
                src={moment.screenshotUrl} 
                alt={moment.caption} 
                className="scrapbook-img"
              />
              <div className="scrapbook-shutter"></div>
            </div>
            
            <div className="scrapbook-meta">
              <span className="moment-game-title meta-label">{moment.gameTitle}</span>
              <span className="moment-date meta-label">{moment.date}</span>
            </div>
            
            <p className="scrapbook-caption">"{moment.caption}"</p>
            {moment.playerTag && (
              <span className="tag moment-player-tag">{moment.playerTag}</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
