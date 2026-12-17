import { useState, type FormEvent } from 'react';
import { ImagePlus, Save } from 'lucide-react';
import { PLAYER_LABELS, STATUS_LABELS, type Game, type GameStatus } from '../lib/supabase';
import { currentMonth, saveGame } from '../lib/helpers';

export type GameValues = Pick<Game, 'title' | 'genre' | 'platform' | 'description' | 'recommended_by' | 'recommendation_reason' | 'status'> & { id?: string };

export default function GameForm({ initial, initialCover, userId, onSaved, onCancel, includePlaylist = false }: {
  initial?: GameValues;
  initialCover?: string | null;
  userId: string;
  onSaved: (game: Game, addToPlaylist: boolean, month: string) => void;
  onCancel?: () => void;
  includePlaylist?: boolean;
}) {
  const [values, setValues] = useState<GameValues>(initial ?? { title: '', genre: '', platform: '', description: '', recommended_by: 'SUJIN', recommendation_reason: '', status: 'WANT_TO_PLAY' });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(initialCover ?? '');
  const [addToPlaylist, setAddToPlaylist] = useState(includePlaylist);
  const [month, setMonth] = useState(currentMonth);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setSaving(true);
    try {
      const game = await saveGame({ values, file, userId });
      onSaved(game, addToPlaylist, month);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
    } finally { setSaving(false); }
  }

  return <form className="game-form" onSubmit={(event) => void submit(event)}>
    <div className="form-grid">
      <label className="field field-wide"><span>게임 제목 *</span><input required maxLength={100} value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} placeholder="예: Spiritfarer" /></label>
      <label className="field"><span>장르</span><input value={values.genre} onChange={(e) => setValues({ ...values, genre: e.target.value })} placeholder="Cozy adventure" /></label>
      <label className="field"><span>플랫폼</span><input value={values.platform} onChange={(e) => setValues({ ...values, platform: e.target.value })} placeholder="Switch, PC…" /></label>
      <label className="field field-wide"><span>게임 소개</span><textarea rows={3} value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} placeholder="어떤 게임인지 알려주세요." /></label>
      <label className="field field-wide"><span>추천 이유</span><textarea rows={2} value={values.recommendation_reason} onChange={(e) => setValues({ ...values, recommendation_reason: e.target.value })} placeholder="왜 같이 해보고 싶나요?" /></label>
      <label className="field"><span>추천한 사람</span><select value={values.recommended_by} onChange={(e) => setValues({ ...values, recommended_by: e.target.value as 'SUJIN' | 'SISTER' | 'BOTH' })}>{Object.entries(PLAYER_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label className="field"><span>플레이 상태</span><select value={values.status} onChange={(e) => setValues({ ...values, status: e.target.value as GameStatus })}>{Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label className="field field-wide"><span>대표 이미지 <small>(JPG, PNG, WEBP · 최대 8MB)</small></span><div className="upload-zone">
        <input id="cover-upload" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => { const next = e.target.files?.[0] ?? null; setFile(next); setPreview(next ? URL.createObjectURL(next) : ''); }} />
        <label htmlFor="cover-upload" className="upload-pick">{preview ? <img src={preview} alt="미리보기" /> : <><ImagePlus size={22} /><span>표지 이미지를 선택해 주세요</span></>}</label>
      </div></label>
      {includePlaylist && <div className="field field-wide playlist-optin"><label className="check-field"><input type="checkbox" checked={addToPlaylist} onChange={(e) => setAddToPlaylist(e.target.checked)} /><span>월별 플레이리스트에 추가</span></label><input aria-label="플레이리스트 월" type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></div>}
    </div>
    {error && <div className="feedback error">{error}</div>}
    <div className="form-actions">{onCancel && <button type="button" className="button button-quiet" onClick={onCancel}>취소</button>}<button className="button button-primary" type="submit" disabled={saving}><Save size={16} />{saving ? '저장하는 중…' : initial?.id ? '수정 저장' : '게임 등록'}</button></div>
  </form>;
}
