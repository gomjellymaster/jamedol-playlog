import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { BookOpen, CalendarHeart, House, Joystick, LogOut, Plus, Stars } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { usePlaylog } from '../lib/PlaylogContext';

const navItems = [
  { to: '/', label: '홈', mobileLabel: '홈', icon: House, end: true },
  { to: '/library', label: '게임 서재', mobileLabel: '서재', icon: BookOpen },
  { to: '/records', label: '우리 기록', mobileLabel: '기록', icon: Stars },
  { to: '/add', label: '게임 추가', mobileLabel: '추가', icon: Plus },
];

function JoystickMenu({ className = '', onMoveMenu }: { className?: string; onMoveMenu: (step: number) => void }) {
  const movedRef = useRef(false);
  const [stickOffset, setStickOffset] = useState({ x: 0, y: 0 });

  function startStick(event: ReactPointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    movedRef.current = false;
    setStickOffset({ x: 0, y: 0 });
  }

  function moveStick(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.parentElement!.getBoundingClientRect();
    const x = Math.max(-24, Math.min(24, event.clientX - (box.left + box.width / 2)));
    const y = Math.max(-16, Math.min(16, event.clientY - (box.top + box.height / 2)));
    setStickOffset({ x, y });
    if (movedRef.current) return;
    if (Math.abs(x) > 18 && Math.abs(x) > Math.abs(y)) { onMoveMenu(x < 0 ? -1 : 1); movedRef.current = true; }
    else if (Math.abs(y) > 12 && Math.abs(y) > Math.abs(x)) { window.scrollBy({ top: y * 8, behavior: 'smooth' }); movedRef.current = true; }
  }

  function endStick() { setStickOffset({ x: 0, y: 0 }); }

  return <div className={`joystick-controller ${className}`} role="group" aria-label="조이스틱을 좌우로 움직여 메뉴를 이동하고 위아래로 움직여 페이지를 스크롤하세요">
    <div className="joystick-rim"><div className="joystick-well"><div className="joystick-stem" style={{ transform: `translate(${stickOffset.x * .35}px, ${stickOffset.y * .25}px)` }} />
      <button type="button" className="joystick-knob" style={{ transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)` }} aria-label="조이스틱 조작" onKeyDown={(event) => { if (event.key === 'ArrowLeft') onMoveMenu(-1); else if (event.key === 'ArrowRight') onMoveMenu(1); else if (event.key === 'ArrowUp') window.scrollBy({ top: -220, behavior: 'smooth' }); else if (event.key === 'ArrowDown') window.scrollBy({ top: 220, behavior: 'smooth' }); }} onPointerDown={startStick} onPointerMove={moveStick} onPointerUp={endStick} onPointerCancel={endStick} onLostPointerCapture={endStick}>
        <span className="joystick-highlight" />
      </button>
    </div></div>
    <span className="joystick-help">좌우: 메뉴 · 위아래: 스크롤</span>
  </div>;
}

export default function AppShell() {
  const { profile } = usePlaylog();
  const navigate = useNavigate();
  const location = useLocation();
  const isDetail = location.pathname.startsWith('/games/');
  const currentIndex = Math.max(0, navItems.findIndex(({ to }) => to === location.pathname || (to === '/library' && isDetail)));

  function moveMenu(step: number) {
    const next = (currentIndex + step + navItems.length) % navItems.length;
    navigate(navItems[next].to);
  }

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
    <main key={location.pathname} className="main-content page-swish"><Outlet /></main>
    <footer className="site-footer"><span>자매돌 플레이로그</span><span>둘이 쌓아가는 게임의 기억 <CalendarHeart size={14} /></span></footer>
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {navItems.map(({ to, label, mobileLabel, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `mobile-nav-item${isActive || (label === '게임 서재' && isDetail) ? ' active' : ''}`}><Icon size={20} /><span>{mobileLabel}</span></NavLink>)}
    </nav>
    <JoystickMenu className="floating-joystick" onMoveMenu={moveMenu} />
  </div>;
}
