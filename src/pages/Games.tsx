import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import GameCard from '../components/GameCard';
import { usePlaylog } from '../lib/PlaylogContext';
import { PLAYER_LABELS, STATUS_LABELS, type GameStatus } from '../lib/supabase';

const statuses: Array<GameStatus | 'ALL'> = ['ALL', 'PLAYING', 'PLANNED', 'CLEARED', 'DROPPED', 'WANT_TO_PLAY'];

export default function Games() {
  const { games, loadingGames, error } = usePlaylog();
  const [status, setStatus] = useState<GameStatus | 'ALL'>('ALL');
  const [recommender, setRecommender] = useState('ALL');
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => games.filter((game) => (status === 'ALL' || game.status === status)
    && (recommender === 'ALL' || game.recommended_by === recommender)
    && `${game.title} ${game.genre} ${game.platform}`.toLowerCase().includes(search.toLowerCase())), [games, status, recommender, search]);

  return <div className="page-wrap fade-in">
    <div className="page-heading library-heading"><div className="eyebrow"><SlidersHorizontal size={14} /> OUR SHARED SHELF</div><h1>GAME<br /><span>LIBRARY</span></h1><p>함께하고 싶은 이야기부터, 이미 끝까지 함께한 세계까지.</p></div>
    <section className="library-controls">
      <div className="filter-tabs" aria-label="플레이 상태 필터">{statuses.map((item) => <button key={item} className={`filter-chip${status === item ? ' selected' : ''}`} onClick={() => setStatus(item)}>{item === 'ALL' ? '전체' : STATUS_LABELS[item]}</button>)}</div>
      <div className="search-row"><label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="게임, 장르, 플랫폼 검색" /></label><select aria-label="추천자 필터" value={recommender} onChange={(event) => setRecommender(event.target.value)}><option value="ALL">모든 추천자</option>{Object.entries(PLAYER_LABELS).map(([key, label]) => <option value={key} key={key}>{label}의 추천</option>)}</select><span className="results-count">{filtered.length} GAMES</span></div>
    </section>
    {error && <div className="feedback error">데이터를 불러오지 못했어요. {error}</div>}
    {loadingGames ? <div className="empty-state">게임 서가를 정리하고 있어요…</div> : filtered.length ? <div className="game-grid">{filtered.map((game) => <GameCard key={game.id} game={game} />)}</div> : <div className="empty-state"><span>♡</span><h2>아직 이 서가에는 게임이 없어요</h2><p>함께 해보고 싶은 게임을 먼저 올려볼까요?</p></div>}
  </div>;
}
