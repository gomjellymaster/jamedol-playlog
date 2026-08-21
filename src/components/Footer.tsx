import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand-section">
          <span className="footer-logo">JAMEDOL PLAYLOG</span>
        </div>
        
        <div className="footer-tagline-section">
          <p className="footer-tagline">Made with games, screams & memories.</p>
        </div>

        <nav className="footer-links-section">
          <Link to="/" className="footer-link meta-label">HOME</Link>
          <Link to="/games" className="footer-link meta-label">GAMES</Link>
          <Link to="/about" className="footer-link meta-label">ABOUT</Link>
        </nav>
      </div>
    </footer>
  );
}
