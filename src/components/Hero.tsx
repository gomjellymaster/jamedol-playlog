import { Link } from 'react-router-dom';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg-wrapper">
        <img 
          src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop" 
          alt="JAMEDOL PLAYLOG Background" 
          className="hero-bg-img"
        />
        <div className="hero-overlay"></div>
      </div>
      
      <div className="hero-content">
        <h1 className="hero-title">
          <span>JAMEDOL</span>
          <span>PLAYLOG</span>
        </h1>
        
        <div className="hero-text-block">
          <p className="hero-subtitle">Two sisters. One game at a time.</p>
          <p className="hero-desc">우리가 같이 플레이한 게임들의 기록</p>
        </div>
        
        <Link to="/games" className="btn btn-primary hero-cta">
          EXPLORE GAMES &rarr;
        </Link>
      </div>
    </section>
  );
}
