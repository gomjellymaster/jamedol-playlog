import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CalendarHeart, House, Joystick, LogOut, Plus, Stars } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { usePlaylog } from '../lib/PlaylogContext';

const navItems = [
  { to: '/', label: '홈', mobileLabel: '홈', icon: House, end: true },
  { to: '/library', label: '게임 서재', mobileLabel: '서재', icon: BookOpen },
  { to: '/records', label: '우리 기록', mobileLabel: '기록', icon: Stars },
  { to: '/add', label: '게임 추가', mobileLabel: '추가', icon: Plus },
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
      <NavLink to="/" className="brand-mark"><span className="brand-stamp"><Joystick size={20} strokeWidth={2.6} /></span><span>자매돌 <em>플레이로그</em></span></NavLink>
      <nav className="desktop-nav" aria-label="Main navigation">
        {navItems.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item${isActive || (label === '게임 서재' && isDetail) ? ' active' : ''}`}><span>{label}</span></NavLink>)}
      </nav>
      <div className="header-profile"><span className="profile-dot">{profile.player_key === 'SUJIN' ? '수' : '언'}</span><span className="profile-label">{profile.display_name}</span><button className="icon-button logout-button" title="로그아웃" onClick={() => void signOut()}><LogOut size={17} /></button></div>
    </header>
    <main className="main-content"><Outlet /></main>
    <footer className="site-footer"><span>자매돌 플레이로그</span><span>둘이 쌓아가는 게임의 기억 <CalendarHeart size={14} /></span></footer>
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {navItems.map(({ to, label, mobileLabel, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `mobile-nav-item${isActive || (label === '게임 서재' && isDetail) ? ' active' : ''}`}><Icon size={20} /><span>{mobileLabel}</span></NavLink>)}
    </nav>
  </div>;
}
