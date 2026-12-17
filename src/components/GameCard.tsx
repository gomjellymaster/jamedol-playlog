import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Game } from '../lib/supabase';
import { PLAYER_LABELS, STATUS_LABELS } from '../lib/supabase';

export default function GameCard({ game, compact = false }: { game: Game; compact?: boolean }) {
  return <Link className={`game-card${compact ? ' compact' : ''}`} to={`/games/${game.id}`}>
    <div className="game-cover-wrap">
      {game.cover_url ? <img src={game.cover_url} alt={`${game.title} game cover`} loading="lazy" /> : <div className="cover-placeholder"><span>J</span></div>}
      <span className={`status-pill status-${game.status.toLowerCase()}`}>{STATUS_LABELS[game.status]}</span>
      <span className="card-arrow"><ArrowUpRight size={17} /></span>
    </div>
    <div className="game-card-info">
      <div className="game-card-meta"><span>{game.genre || '장르 미정'}</span><span>{game.platform || '플랫폼 미정'}</span></div>
      <h3>{game.title}</h3>
      {!compact && <><p className="card-reason">{game.recommendation_reason || '이 게임의 이야기를 함께 기록해 봐요.'}</p><div className="card-recommender"><span className="mini-avatar">{PLAYER_LABELS[game.recommended_by]?.[0] ?? 'J'}</span>{PLAYER_LABELS[game.recommended_by] ?? game.recommended_by}의 추천</div></>}
      {compact && <div className="card-recommender"><span className="mini-avatar">{(game.created_by_profile?.display_name ?? (game.created_by ? '멤버' : '기존'))?.[0] ?? 'J'}</span>{game.created_by_profile?.display_name ?? (game.created_by ? '가족 멤버' : '기존 기록')} · {new Date(game.created_at).toLocaleDateString('ko-KR')}</div>}
    </div>
  </Link>;
}
