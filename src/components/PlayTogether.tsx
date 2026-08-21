import type { PlayTogetherInfo } from '../data/games';
import './PlayTogether.css';

interface PlayTogetherProps {
  info: PlayTogetherInfo;
}

export default function PlayTogether({ info }: PlayTogetherProps) {
  return (
    <div className="play-together fade-in">
      <h3 className="section-title-editorial pt-title">PLAY TOGETHER</h3>
      
      <div className="pt-list">
        <div className="pt-row">
          <span className="pt-label meta-label">DATE</span>
          <span className="pt-value">{info.startDate} &mdash; {info.endDate}</span>
        </div>
        <div className="pt-row">
          <span className="pt-label meta-label">PLAYTIME</span>
          <span className="pt-value highlight-accent">{info.playtime}</span>
        </div>
        <div className="pt-row">
          <span className="pt-label meta-label">PLATFORM</span>
          <span className="pt-value">{info.platform}</span>
        </div>
        <div className="pt-row">
          <span className="pt-label meta-label">PARTY SIZE</span>
          <span className="pt-value">{info.players}</span>
        </div>
        <div className="pt-row">
          <span className="pt-label meta-label">STATUS</span>
          <span className={`pt-value status-badge ${info.status.toLowerCase().replace(' ', '-')}`}>
            {info.status}
          </span>
        </div>
      </div>
    </div>
  );
}
