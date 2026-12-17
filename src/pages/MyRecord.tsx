import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookHeart, Star, Trophy } from 'lucide-react';
import { usePlaylog } from '../lib/PlaylogContext';
import { formatDate } from '../lib/helpers';
import { supabase, type GameReview } from '../lib/supabase';

export default function MyRecord() {
  const { profile, games } = usePlaylog();
  const [reviews, setReviews] = useState<GameReview[]>([]);
  const [loading, setLoading] = useState(true);
  const ownReviews = reviews.filter((review) => review.author_id === profile.id || review.author_name === profile.display_name);
  const recommendedCount = games.filter((game) => game.recommended_by === profile.player_key).length;
  const clearedCount = games.filter((game) => game.status === 'CLEARED').length;

  useEffect(() => {
    if (!supabase) return;
    void supabase.from('game_reviews').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setReviews((data ?? []) as GameReview[]); setLoading(false); });
  }, [profile.id, profile.display_name]);

  return <div className="page-wrap fade-in">
    <div className="page-heading record-heading"><div className="eyebrow"><BookHeart size={14} /> OUR LITTLE HISTORY</div><h1>MY<br /><span>RECORD</span></h1><p>{profile.display_name}의 추천과 감상을 모아두었어요.</p></div>
    <div className="record-summary"><div><span>내가 추천한 게임</span><strong>{recommendedCount}</strong><small>games on our shelf</small></div><div><span>함께 클리어한 게임</span><strong>{clearedCount}</strong><small>shared endings</small></div><div><span>내가 남긴 리뷰</span><strong>{ownReviews.length}</strong><small>little notes</small></div></div>
    <section className="record-reviews"><div className="section-heading"><div><div className="eyebrow"><Star size={14} /> YOUR GAME NOTES</div><h2>내가 남긴 리뷰</h2><p>각 게임 페이지에서 감상을 덧붙이거나 수정할 수 있어요.</p></div><span className="section-count">{ownReviews.length} REVIEWS</span></div>
      {loading ? <div className="empty-state">기록을 모으고 있어요…</div> : ownReviews.length ? <div className="record-review-grid">{ownReviews.map((review) => { const game = games.find((item) => item.id === review.game_id); return <Link to={`/games/${review.game_id}`} className="record-review-card" key={review.id}><div className="record-review-top"><span className="record-game-title">{game?.title ?? 'JAMEDOL GAME'}</span><span className="record-rating"><Star size={14} fill="currentColor" />{Number(review.rating).toFixed(1)}</span></div>{review.one_line && <h3>{review.one_line}</h3>}<p>{review.body || '한 줄 평으로 기억을 남겼어요.'}</p><time>{formatDate(review.updated_at)}</time></Link>; })}</div> : <div className="empty-state"><Trophy size={24} /><h3>첫 감상을 기다리고 있어요</h3><p>게임 상세 페이지에서 별점과 리뷰를 남기면 여기에 모여요.</p><Link to="/library" className="button button-soft">게임 둘러보기</Link></div>}
    </section>
  </div>;
}
