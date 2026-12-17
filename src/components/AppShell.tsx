import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CalendarHeart, House, LogOut, Plus, Stars } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { usePlaylog } from '../lib/PlaylogContext';

const navItems = [
  { to: '/', label: 'HOME', icon: House, end: true },
  { to: '/library', label: 'GAME LIBRARY', icon: BookOpen },
  { to: '/records', label: 'MY RECORD', icon: Stars },
  { to: '/add', label: 'ADD GAME', icon: Plus },
];

export default function AppShell() {
  const { profile } = usePlaylog();
  const navigate = useNavigate();
  const location = useLocation();
  const isDetail = location.pathname.startsWith('/games/');

  async function signOut() {
    await supabase?.auth.signOut();
    navigate('/');
  }

  return <div className="site-shell">
    <header className="site-header">
      <NavLink to="/" className="brand-mark"><span className="brand-stamp">J</span><span>JAMEDOL <em>PLAYLOG</em></span></NavLink>
      <nav className="desktop-nav" aria-label="Main navigation">
        {navItems.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item${isActive || (label === 'GAME LIBRARY' && isDetail) ? ' active' : ''}`}><span>{label}</span></NavLink>)}
      </nav>
      <div className="header-profile"><span className="profile-dot">{profile.player_key === 'SUJIN' ? '수' : '언'}</span><span className="profile-label">{profile.display_name}</span><button className="icon-button logout-button" title="로그아웃" onClick={() => void signOut()}><LogOut size={17} /></button></div>
    </header>
    <main className="main-content"><Outlet /></main>
    <footer className="site-footer"><span>JAMEDOL PLAYLOG</span><span>둘이 쌓아가는 게임의 기억 <CalendarHeart size={14} /></span></footer>
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {navItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `mobile-nav-item${isActive || (label === 'GAME LIBRARY' && isDetail) ? ' active' : ''}`}><Icon size={20} /><span>{label === 'GAME LIBRARY' ? 'LIBRARY' : label === 'MY RECORD' ? 'RECORD' : label === 'ADD GAME' ? 'ADD' : 'HOME'}</span></NavLink>)}
    </nav>
  </div>;
}
