import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, ChevronDown, Plus, Sparkles } from 'lucide-react';
import GameCard from '../components/GameCard';
import { ensurePlaylist, currentMonth, monthDate, monthTitle } from '../lib/helpers';
import { usePlaylog } from '../lib/PlaylogContext';
import { supabase, type Playlist } from '../lib/supabase';

interface PlaylistRow { id: string; game_id: string; sort_order: number }

export default function Home() {
  const { user, profile, games, loadingGames } = usePlaylog();
  const [month, setMonth] = useState(currentMonth());
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [entries, setEntries] = useState<PlaylistRow[]>([]);
  const [months, setMonths] = useState<string[]>([]);
  const [selectedGame, setSelectedGame] = useState('');
  const [loadingPlaylist, setLoadingPlaylist] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadPlaylist = useCallback(async (monthValue: string) => {
    if (!supabase) return;
    setLoadingPlaylist(true); setFeedback('');
    try {
      const ensured = await ensurePlaylist(monthValue, user.id);
      setPlaylist(ensured as Playlist);
      const { data, error } = await supabase.from('playlist_games').select('id, game_id, sort_order').eq('playlist_id', ensured.id).order('sort_order').order('created_at');
      if (error) throw error;
      setEntries((data ?? []) as PlaylistRow[]);
      const { data: playlistMonths } = await supabase.from('monthly_playlists').select('month').order('month', { ascending: false });
      setMonths((playlistMonths ?? []).map((item) => String(item.month).slice(0, 7)));
    } catch (error) { setFeedback(error instanceof Error ? error.message : '플레이리스트를 불러오지 못했어요.'); }
    finally { setLoadingPlaylist(false); }
  }, [user.id]);

  useEffect(() => { void loadPlaylist(month); }, [month, loadPlaylist]);
  useEffect(() => {
    if (!supabase) return;
    const channel = supabase.channel(`monthly-playlist-${month}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'playlist_games' }, () => void loadPlaylist(month))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'monthly_playlists', filter: `month=eq.${monthDate(month)}` }, () => void loadPlaylist(month))
      .subscribe();
    return () => { void supabase?.removeChannel(channel); };
  }, [month, loadPlaylist]);

  async function addToPlaylist() {
    if (!playlist || !selectedGame || !supabase) return;
    const { error } = await supabase.from('playlist_games').upsert({ playlist_id: playlist.id, game_id: selectedGame, added_by: profile.id, sort_order: entries.length }, { onConflict: 'playlist_id,game_id', ignoreDuplicates: true });
    if (error) setFeedback(error.message);
    else { setSelectedGame(''); setFeedback('이번 달 목록에 담았어요.'); void loadPlaylist(month); }
  }

  const playlistGames = entries.map((entry) => games.find((game) => game.id === entry.game_id)).filter((game) => game !== undefined);
  const playingCount = playlistGames.filter((game) => game.status === 'PLAYING').length;
  const clearedCount = playlistGames.filter((game) => game.status === 'CLEARED').length;
  const availableGames = games.filter((game) => !entries.some((entry) => entry.game_id === game.id));
  const shiftMonth = (delta: number) => {
    const date = new Date(`${month}-01T12:00:00`); date.setMonth(date.getMonth() + delta);
    setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  return <div className="home-page fade-in">
    <section className="playlist-hero page-wrap">
      <div className="playlist-intro">
        <div className="eyebrow"><Sparkles size={14} /> A LITTLE SOMETHING TO LOOK FORWARD TO</div>
        <p className="kicker">OUR MONTHLY CO-OP CORNER</p>
        <h1>{monthTitle(month).replace(' PLAYLIST', '')}<br /><span>PLAYLIST</span></h1>
        <p className="playlist-subtitle">Games we want to play this {new Date(`${month}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long' })}.</p>
        <div className="playlist-month-picker">
          <button className="icon-button" aria-label="이전 달" onClick={() => shiftMonth(-1)}><ArrowLeft size={18} /></button>
          <label><CalendarDays size={16} /><input aria-label="플레이리스트 월" type="month" value={month} onChange={(event) => event.target.value && setMonth(event.target.value)} /><ChevronDown size={14} /></label>
          <button className="icon-button" aria-label="다음 달" onClick={() => shiftMonth(1)}><ArrowRight size={18} /></button>
        </div>
        {months.length > 1 && <div className="archive-months">보관된 달 <select aria-label="지난 플레이리스트" value={month} onChange={(event) => setMonth(event.target.value)}>{months.map((item) => <option key={item} value={item}>{new Date(`${item}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</option>)}</select></div>}
      </div>
      <div className="playlist-art" aria-hidden="true">
        <div className="sun-disc"></div><img src="/images/moss-the-forgotten-relic.jpg" alt=""/><img src="/images/split-fiction.jpg" alt=""/><div className="art-note">just<br />us &<br />our next<br />adventure</div>
      </div>
    </section>

    <section className="page-wrap playlist-section">
      <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> MADE FOR THE TWO OF US</div><h2>{playlist?.title ?? monthTitle(month)}</h2><p>{playlist?.subtitle ?? `Games we want to play this ${month}.`}</p></div><span className="section-count">{String(playlistGames.length).padStart(2, '0')} GAMES</span></div>
      {feedback && <div className="feedback success">{feedback}</div>}
      <div className="playlist-add-row"><select aria-label="플레이리스트에 넣을 게임" value={selectedGame} onChange={(event) => setSelectedGame(event.target.value)}><option value="">라이브러리에서 게임을 골라 담기</option>{availableGames.map((game) => <option key={game.id} value={game.id}>{game.title}</option>)}</select><button onClick={() => void addToPlaylist()} className="button button-soft" disabled={!selectedGame}><Plus size={16} /> 이 달에 담기</button><Link to="/add" className="text-link">새 게임 등록 <ArrowRight size={14} /></Link></div>
      {loadingPlaylist || loadingGames ? <div className="empty-state">이번 달 이야기를 모으고 있어요…</div> : playlistGames.length ? <div className="game-grid playlist-grid">{playlistGames.map((game) => <GameCard key={game.id} game={game} />)}</div> : <div className="empty-state playlist-empty"><span className="empty-illustration">✿</span><h3>이번 달의 모험을 골라볼까요?</h3><p>라이브러리에서 게임을 담거나 새 게임을 등록하면 월별 기록으로 보관돼요.</p><Link to="/add" className="button button-primary"><Plus size={16} /> 게임 추천하기</Link></div>}
    </section>

    <section className="page-wrap stats-section">
      <div className="section-heading"><div><div className="eyebrow">A QUICK LITTLE CHECK-IN</div><h2>이번 달 플레이 현황</h2></div><span className="section-count">{new Date(`${month}-01T12:00:00`).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' })}</span></div>
      <div className="stats-cards"><div className="stat-card stat-highlight"><span>이번 달 추천</span><strong>{playlistGames.length}</strong><small>게임</small></div><div className="stat-card"><span>플레이 중</span><strong>{playingCount}</strong><small>게임</small></div><div className="stat-card"><span>이번 달 클리어</span><strong>{clearedCount}</strong><small>게임</small></div></div>
    </section>

    <section className="page-wrap recent-section">
      <div className="section-heading"><div><div className="eyebrow">FRESH OFF THE SHELF</div><h2>최근 등록한 게임</h2><p>우리의 다음 플레이 후보를 살펴봐요.</p></div><Link to="/library" className="text-link">라이브러리 전체 보기 <ArrowRight size={15} /></Link></div>
      {games.length ? <div className="game-grid recent-grid">{games.slice(0, 4).map((game) => <GameCard key={game.id} game={game} compact />)}</div> : <div className="recent-empty"><span>처음으로 남길 게임을 기다리고 있어요</span><Link to="/add">게임 등록 <ArrowRight size={15} /></Link></div>}
    </section>
  </div>;
}
