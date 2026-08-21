import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import './Header.css';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="header">
      <div className="header-container">
        <NavLink to="/" className="brand-logo" onClick={() => setIsOpen(false)}>
          JAMEDOL PLAYLOG
        </NavLink>

        {/* Desktop Nav */}
        <nav className="nav-desktop">
          <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            HOME
          </NavLink>
          <NavLink to="/games" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            GAMES
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            ABOUT
          </NavLink>
        </nav>

        {/* Mobile menu toggle button */}
        <button className="mobile-toggle-btn" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle Navigation">
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Nav Overlay */}
      {isOpen && (
        <nav className="nav-mobile fade-in">
          <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} onClick={() => setIsOpen(false)}>
            HOME
          </NavLink>
          <NavLink to="/games" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} onClick={() => setIsOpen(false)}>
            GAMES
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} onClick={() => setIsOpen(false)}>
            ABOUT
          </NavLink>
        </nav>
      )}
    </header>
  );
}
