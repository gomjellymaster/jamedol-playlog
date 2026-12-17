import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Camera, Heart, MessageCircle, Pencil, Send, Sparkles, Star, Trash2, X } from 'lucide-react';
import GameForm, { type GameValues } from '../components/GameForm';
import { usePlaylog } from '../lib/PlaylogContext';
import { formatDate } from '../lib/helpers';
import { friendlyError, PLAYER_LABELS, STATUS_LABELS, supabase, type GameComment, type GameMoment, type GameReview, type PlaySession, type Profile } from '../lib/supabase';

export default function GameDetail() {
  const { id = '' } = useParams();
  const { games, profile, user, refreshGames } = usePlaylog();
  const navigate = useNavigate();
  const game = games.find((item) => item.id === id);
  const [comments, setComments] = useState<GameComment[]>([]);
  const [reviews, setReviews] = useState<GameReview[]>([]);
  const [sessions, setSessions] = useState<PlaySession[]>([]);
  const [moments, setMoments] = useState<GameMoment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editingGame, setEditingGame] = useState(false);
  const [showMomentForm, setShowMomentForm] = useState(false);
  const [momentCaption, setMomentCaption] = useState('');
  const [momentDate, setMomentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [momentTag, setMomentTag] = useState<'SUJIN' | 'SISTER' | 'BOTH'>(profile.player_key);
  const [momentFile, setMomentFile] = useState<File | null>(null);
  const [savingMoment, setSavingMoment] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewOneLine, setReviewOneLine] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadDiscussion = useCallback(async () => {
    if (!supabase || !id) return;
    const [commentsResult, reviewsResult, profilesResult, sessionsResult, momentsResult] = await Promise.all([
      supabase.from('game_comments').select('*').eq('game_id', id).order('created_at'),
      supabase.from('game_reviews').select('*').eq('game_id', id).order('created_at', { ascending: false }),
      supabase.from('profiles').select('*'),
      supabase.from('play_sessions').select('*').eq('game_id', id).order('started_on', { ascending: false }),
      supabase.from('game_moments').select('*').eq('game_id', id).order('played_on'),
    ]);
    if (commentsResult.error || reviewsResult.error) {
      setError(friendlyError(commentsResult.error?.message ?? reviewsResult.error?.message ?? '기록을 읽지 못했어요.')); return;
    }
    const members = (profilesResult.data ?? []) as Profile[];
    setComments(((commentsResult.data ?? []) as GameComment[]).map((comment) => ({ ...comment, author: members.find((member) => member.id === comment.author_id) })));
    setReviews(((reviewsResult.data ?? []) as GameReview[]).map((review) => ({ ...review, author: review.author_id ? members.find((member) => member.id === review.author_id) ?? null : null })));
    setSessions((sessionsResult.data ?? []) as PlaySession[]);
    const savedMoments = (momentsResult.data ?? []) as GameMoment[];
    const resolvedMoments = await Promise.all(savedMoments.map(async (moment) => {
      if (!moment.screenshot_path) return { ...moment, screenshot_url: null };
      if (moment.screenshot_path.startsWith('/') || moment.screenshot_path.startsWith('http')) {
        return { ...moment, screenshot_url: moment.screenshot_path };
      }
      const { data } = await supabase!.storage.from('game-covers').createSignedUrl(moment.screenshot_path, 60 * 60);
      return { ...moment, screenshot_url: data?.signedUrl ?? null };
    }));
    setMoments(resolvedMoments);
  }, [id]);

  useEffect(() => { void loadDiscussion(); }, [loadDiscussion]);
  useEffect(() => {
    if (!supabase || !id) return;
    const channel = supabase.channel(`game-talk-${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_comments', filter: `game_id=eq.${id}` }, () => void loadDiscussion())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_reviews', filter: `game_id=eq.${id}` }, () => void loadDiscussion())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_moments', filter: `game_id=eq.${id}` }, () => void loadDiscussion())
      .subscribe();
    return () => { void supabase?.removeChannel(channel); };
  }, [id, loadDiscussion]);

  useEffect(() => {
    const mine = reviews.find((review) => review.author_id === profile.id);
    if (mine) { setReviewRating(mine.rating); setReviewOneLine(mine.one_line); setReviewBody(mine.body); }
    else { setReviewRating(5); setReviewOneLine(''); setReviewBody(''); }
  }, [reviews, profile.id]);

  if (!game) return <div className="page-wrap"><div className="empty-state"><h2>이 게임을 찾을 수 없어요</h2><Link to="/library" className="button button-soft">라이브러리로 돌아가기</Link></div></div>;
  const activeGame = game;

  async function postComment(event: FormEvent) {
    event.preventDefault(); if (!supabase || !commentText.trim()) return;
    setError('');
    if (editingComment) {
      const { error: updateError } = await supabase.from('game_comments').update({ body: commentText.trim() }).eq('id', editingComment);
      if (updateError) setError(friendlyError(updateError.message)); else { setCommentText(''); setEditingComment(null); void loadDiscussion(); }
      return;
    }
    const { error: insertError } = await supabase.from('game_comments').insert({ game_id: activeGame.id, author_id: profile.id, parent_id: replyTo, body: commentText.trim() });
    if (insertError) setError(friendlyError(insertError.message)); else { setCommentText(''); setReplyTo(null); void loadDiscussion(); }
  }

  async function saveReview(event: FormEvent) {
    event.preventDefault(); if (!supabase) return;
    setSavingReview(true); setError('');
    const { error: saveError } = await supabase.from('game_reviews').upsert({ game_id: activeGame.id, author_id: profile.id, author_name: profile.display_name, rating: reviewRating, one_line: reviewOneLine.trim(), body: reviewBody.trim() }, { onConflict: 'game_id,author_id' });
    if (saveError) setError(friendlyError(saveError.message)); else { setMessage('감상을 서재에 담았어요.'); void loadDiscussion(); }
    setSavingReview(false);
  }

  async function saveMoment(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !momentCaption.trim()) return;
    setSavingMoment(true);
    setError('');
    let screenshotPath = '';

    if (momentFile) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
      if (!allowedTypes.includes(momentFile.type)) {
        setError('JPG, PNG, WEBP 또는 AVIF 사진을 선택해 주세요.');
        setSavingMoment(false);
        return;
      }
      if (momentFile.size > 8 * 1024 * 1024) {
        setError('사진은 8MB 이하로 올려 주세요.');
        setSavingMoment(false);
        return;
      }
      const extension = momentFile.type === 'image/jpeg' ? 'jpg' : momentFile.type.split('/')[1];
      screenshotPath = `moments/${activeGame.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from('game-covers').upload(screenshotPath, momentFile, { contentType: momentFile.type, upsert: false });
      if (uploadError) {
        setError(friendlyError(uploadError.message));
        setSavingMoment(false);
        return;
      }
    }

    const { error: insertError } = await supabase.from('game_moments').insert({
      id: crypto.randomUUID(),
      game_id: activeGame.id,
      screenshot_path: screenshotPath,
      played_on: momentDate || null,
      caption: momentCaption.trim(),
      player_tag: momentTag,
    });
    if (insertError) {
      if (screenshotPath) await supabase.storage.from('game-covers').remove([screenshotPath]);
      setError(friendlyError(insertError.message));
    } else {
      setMomentCaption('');
      setMomentFile(null);
      setMomentDate(new Date().toISOString().slice(0, 10));
      setShowMomentForm(false);
      setMessage('우리의 순간을 서재에 담았어요.');
      await loadDiscussion();
    }
    setSavingMoment(false);
  }

  async function deleteGame() {
    if (!supabase || !window.confirm(`${activeGame.title}과 이 게임의 댓글·리뷰를 삭제할까요?`)) return;
    const { error: deleteError } = await supabase.from('games').delete().eq('id', activeGame.id);
    if (deleteError) { setError(friendlyError(deleteError.message)); return; }
    if (activeGame.cover_path) await supabase.storage.from('game-covers').remove([activeGame.cover_path]);
    await refreshGames(); navigate('/library');
  }

  function savedGame() { setEditingGame(false); void refreshGames(); }

  const review = reviews.find((item) => item.author_id === profile.id);
  const topLevelComments = comments.filter((comment) => !comment.parent_id);
  const replyComments = (parentId: string) => comments.filter((comment) => comment.parent_id === parentId);

  return <div className="page-wrap detail-page fade-in">
    <Link to="/library" className="back-link"><ArrowLeft size={17} /> 게임 라이브러리</Link>
    <section className="detail-top">
      <div className="detail-cover">{activeGame.cover_url ? <img src={activeGame.cover_url} alt={`${activeGame.title} cover`} /> : <div className="cover-placeholder"><span>J</span></div>}</div>
      <div className="detail-intro">
        <div className="detail-kicker"><span className={`status-dot ${activeGame.status.toLowerCase()}`} />{STATUS_LABELS[activeGame.status]} <span>·</span>{PLAYER_LABELS[activeGame.recommended_by]}</div>
        <h1>{activeGame.title}</h1>
        <div className="detail-tags"><span>{activeGame.genre || '장르 미정'}</span><span>{activeGame.platform || '플랫폼 미정'}</span><span><CalendarDays size={14} /> 등록 {formatDate(activeGame.created_at)}</span></div>
        <p className="detail-description">{activeGame.description || '아직 소개가 없어요. 둘만의 말로 이 게임을 소개해 주세요.'}</p>
        <div className="recommend-note"><span>추천 이유</span><p>{activeGame.recommendation_reason || '아직 추천 이유를 적지 않았어요.'}</p></div>
        <div className="detail-actions"><button className="button button-soft" onClick={() => setEditingGame(true)}><Pencil size={15} /> 게임 정보 수정</button><button className="icon-button danger-icon" title="게임 삭제" onClick={() => void deleteGame()}><Trash2 size={17} /></button></div>
      </div>
    </section>

    {sessions.length > 0 && <section className="history-strip"><div className="eyebrow"><CalendarDays size={14} /> PLAYED TOGETHER</div><div className="session-list">{sessions.map((session) => <div className="session-chip" key={session.id}><strong>{session.duration}</strong><span>{session.platform} · {session.players}</span><small>{session.started_on ? formatDate(session.started_on) : ''}{session.finished_on ? ` — ${formatDate(session.finished_on)}` : ''}</small></div>)}</div></section>}
    <section className="moments-strip">
      <div className="section-heading moments-heading">
        <div><div className="eyebrow"><Sparkles size={14} /> LITTLE MOMENTS WE KEPT</div><h2>우리의 순간</h2><p>같이 웃었던 장면을 사진과 함께 모아요.</p></div>
        <div className="moment-heading-actions"><span className="section-count">{moments.length} MEMORIES</span><button className="button button-soft moment-add-button" onClick={() => setShowMomentForm((visible) => !visible)}><Heart size={15} /> 순간 추가</button></div>
      </div>
      {showMomentForm && <form className="moment-composer" onSubmit={(event) => void saveMoment(event)}>
        <label className="moment-photo-pick"><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => setMomentFile(event.target.files?.[0] ?? null)} /><Camera size={21} /><strong>{momentFile?.name ?? '사진 고르기'}</strong><span>사진은 선택 사항이에요 · 8MB 이하</span></label>
        <div className="moment-fields">
          <label className="field"><span>언제였나요?</span><input type="date" value={momentDate} onChange={(event) => setMomentDate(event.target.value)} /></label>
          <label className="field"><span>누구의 순간인가요?</span><select value={momentTag} onChange={(event) => setMomentTag(event.target.value as 'SUJIN' | 'SISTER' | 'BOTH')}><option value="SUJIN">수진</option><option value="SISTER">언니</option><option value="BOTH">둘이 함께</option></select></label>
          <label className="field field-wide"><span>기억하고 싶은 장면</span><textarea required maxLength={500} rows={3} value={momentCaption} onChange={(event) => setMomentCaption(event.target.value)} placeholder="그때 무슨 일이 있었는지 적어 주세요… 💛" /></label>
          <div className="form-actions field-wide"><button className="button button-soft" type="button" onClick={() => setShowMomentForm(false)}>취소</button><button className="button button-primary" disabled={savingMoment || !momentCaption.trim()}>{savingMoment ? '담는 중…' : '순간 저장하기'}</button></div>
        </div>
      </form>}
      {moments.length ? <div className="moment-grid">{moments.map((moment) => <article className="moment-card" key={moment.id}>{moment.screenshot_url ? <img src={moment.screenshot_url} alt="우리의 게임 순간" loading="lazy" /> : <div className="moment-image-placeholder"><Heart size={25} /></div>}<div><div className="moment-meta"><time>{moment.played_on ? formatDate(moment.played_on) : '날짜 미정'}</time><span>{PLAYER_LABELS[moment.player_tag]}</span></div><p>{moment.caption}</p></div></article>)}</div> : <div className="moment-empty"><span>♡</span><p>아직 모아 둔 순간이 없어요. 첫 추억을 남겨볼까요?</p></div>}
    </section>

    <section className="discussion-section">
      <div className="section-heading"><div><div className="eyebrow"><MessageCircle size={14} /> JUST BETWEEN US</div><h2>이 게임 이야기</h2><p>이 페이지에만 남는 댓글과 답글이에요.</p></div><span className="section-count">{comments.length} NOTES</span></div>
      <div className="discussion-layout">
        <div className="comment-column">
          <form className="comment-composer" onSubmit={(event) => void postComment(event)}>
            {replyTo && <div className="replying-to">답글 남기는 중 <button type="button" onClick={() => setReplyTo(null)} aria-label="답글 취소"><X size={14} /></button></div>}
            {editingComment && <div className="replying-to">댓글 수정 중 <button type="button" onClick={() => { setEditingComment(null); setCommentText(''); }} aria-label="수정 취소"><X size={14} /></button></div>}
            <textarea aria-label="댓글" rows={3} maxLength={2000} value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="작은 감상이나 이모지를 남겨보세요… 🎮" />
            <div className="composer-footer"><span>{profile.display_name}으로 남겨요</span><button className="button button-primary" disabled={!commentText.trim()}><Send size={15} /> 보내기</button></div>
          </form>
          <div className="comments-list">{topLevelComments.length ? topLevelComments.map((comment) => <article className="comment-card" key={comment.id}>
            <div className="comment-head"><span className="member-avatar">{comment.author?.display_name?.[0] ?? '?'}</span><div><strong>{comment.author?.display_name ?? '가족 멤버'}</strong><time>{formatDate(comment.created_at)}</time></div></div>
            <p className="comment-body">{comment.body}</p>
            <div className="comment-actions"><button onClick={() => { setReplyTo(comment.id); setEditingComment(null); setCommentText(''); }}>답글</button>{comment.author_id === profile.id && <><button onClick={() => { setEditingComment(comment.id); setReplyTo(null); setCommentText(comment.body); }}>수정</button><button onClick={async () => { if (window.confirm('이 댓글을 지울까요?')) { const { error: deleteError } = await supabase!.from('game_comments').delete().eq('id', comment.id); if (deleteError) setError(deleteError.message); else void loadDiscussion(); } }}>삭제</button></>}</div>
            {replyComments(comment.id).map((reply) => <div className="comment-reply" key={reply.id}><div className="comment-head"><span className="member-avatar small">{reply.author?.display_name?.[0] ?? '?'}</span><div><strong>{reply.author?.display_name ?? '가족 멤버'}</strong><time>{formatDate(reply.created_at)}</time></div></div><p className="comment-body">{reply.body}</p>{reply.author_id === profile.id && <div className="comment-actions"><button onClick={() => { setEditingComment(reply.id); setReplyTo(null); setCommentText(reply.body); }}>수정</button><button onClick={async () => { if (window.confirm('이 답글을 지울까요?')) { const { error: deleteError } = await supabase!.from('game_comments').delete().eq('id', reply.id); if (deleteError) setError(deleteError.message); else void loadDiscussion(); } }}>삭제</button></div>}</div>)}
          </article>) : <div className="empty-state small-empty"><MessageCircle size={24} /><p>아직 나눈 이야기가 없어요. 첫 말을 남겨볼까요?</p></div>}</div>
        </div>
        <aside className="review-column">
          <div className="review-form-card"><div className="eyebrow"><Star size={14} /> YOUR OWN REVIEW</div><h3>{review ? '내 감상 수정하기' : '플레이 후 감상 남기기'}</h3><form onSubmit={(event) => void saveReview(event)}>
            <label className="field"><span>별점</span><div className="rating-picker">{[1,2,3,4,5].map((rating) => <button type="button" key={rating} aria-label={`${rating}점`} className={rating <= reviewRating ? 'rated' : ''} onClick={() => setReviewRating(rating)}><Star size={22} fill={rating <= reviewRating ? 'currentColor' : 'none'} /></button>)}<strong>{reviewRating}.0</strong></div></label>
            <label className="field"><span>한 줄 평</span><input maxLength={120} value={reviewOneLine} onChange={(event) => setReviewOneLine(event.target.value)} placeholder="한 문장으로 남겨보면…" /></label>
            <label className="field"><span>조금 더 긴 감상</span><textarea rows={4} value={reviewBody} onChange={(event) => setReviewBody(event.target.value)} placeholder="기억하고 싶은 장면, 같이 웃었던 순간…" /></label>
            <button className="button button-primary full-button" disabled={savingReview}>{savingReview ? '저장하는 중…' : review ? '리뷰 수정하기' : '리뷰 남기기'}</button>
          </form></div>
          <div className="reviews-list"><h3>둘의 별점</h3>{reviews.length ? reviews.map((item) => <article className="review-card" key={item.id}><div className="review-card-head"><strong>{item.author?.display_name ?? item.author_name}</strong><span><Star size={14} fill="currentColor" /> {Number(item.rating).toFixed(1)}</span></div>{item.one_line && <h4>{item.one_line}</h4>}{item.body && <p>{item.body}</p>}{item.quote && <blockquote>{item.quote}</blockquote>}{item.author_id === profile.id && <div className="comment-actions"><button onClick={() => document.querySelector('.review-form-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>수정</button><button onClick={async () => { if (window.confirm('내 리뷰를 삭제할까요?')) { const { error: deleteError } = await supabase!.from('game_reviews').delete().eq('id', item.id); if (deleteError) setError(deleteError.message); else void loadDiscussion(); } }}>삭제</button></div>}</article>) : <p className="muted-note">아직 리뷰가 없어요. 플레이를 마친 뒤 남겨주세요.</p>}</div>
        </aside>
      </div>
      {message && <div className="feedback success">{message}</div>}{error && <div className="feedback error">{error}</div>}
    </section>

    {editingGame && <div className="modal-scrim" role="presentation" onClick={() => setEditingGame(false)}><section className="edit-modal panel" role="dialog" aria-modal="true" aria-label="게임 정보 수정" onClick={(event) => event.stopPropagation()}><div className="modal-title"><div><div className="eyebrow">KEEP THE SHELF TIDY</div><h2>게임 정보 수정</h2></div><button className="icon-button" onClick={() => setEditingGame(false)}><X size={18} /></button></div><GameForm initial={activeGame as GameValues} initialCover={activeGame.cover_url} userId={user.id} onSaved={savedGame} onCancel={() => setEditingGame(false)} /></section></div>}
  </div>;
}
