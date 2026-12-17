import { supabase, type Game, type GameStatus } from './supabase';

export const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const monthDate = (month: string) => `${month}-01`;
export const monthLabel = (month: string, locale = 'en-US') => new Date(`${month}-01T12:00:00`).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
export const monthTitle = (month: string) => `${new Date(`${month}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long' }).toUpperCase()} PLAYLIST`;
export const formatDate = (date: string) => new Date(date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });

const seedCover: Record<string, string> = {
  'little-nightmares-2': '/images/little-nightmares-2.jpg',
  'little-nightmares-1': '/images/little-nightmares-1.jpg',
  reanimal: '/images/reanimal.jpg', limbo: '/images/limbo.jpg', inside: '/images/inside.jpg',
  'moss-the-forgotten-relic': '/images/moss-the-forgotten-relic.jpg',
  'split-fiction': '/images/split-fiction.jpg', 'it-takes-two': '/images/it-takes-two.jpg',
  'overcooked-all-you-can-eat': '/images/overcooked-all-you-can-eat.jpg', biped: '/images/biped.jpg',
  'brothers-remake': '/images/brothers-remake.jpg',
};

export function staticCover(gameId: string) { return seedCover[gameId] ?? ''; }

export async function ensurePlaylist(month: string, userId: string) {
  if (!supabase) throw new Error('공유 저장소에 연결되지 않았어요.');
  const normalizedMonth = monthDate(month);
  const { error: insertError } = await supabase.from('monthly_playlists').upsert({
    month: normalizedMonth,
    title: monthTitle(month),
    subtitle: `Games we want to play this ${new Date(`${month}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long' })}.`,
    created_by: userId,
  }, { onConflict: 'month', ignoreDuplicates: true });
  if (insertError) throw insertError;
  const { data, error } = await supabase.from('monthly_playlists').select('*').eq('month', normalizedMonth).single();
  if (error) throw error;
  return data;
}

export async function saveGame(input: {
  values: { id?: string; title: string; genre: string; platform: string; description: string; recommended_by: string; recommendation_reason: string; status: GameStatus };
  file: File | null;
  userId: string;
}) {
  if (!supabase) throw new Error('공유 저장소에 연결되지 않았어요.');
  const { values, file, userId } = input;
  const existing = values.id ? (await supabase.from('games').select('cover_path').eq('id', values.id).single()).data as Pick<Game, 'cover_path'> | null : null;
  let coverPath = existing?.cover_path ?? null;
  if (file) {
    if (!file.type.startsWith('image/')) throw new Error('이미지 파일만 업로드할 수 있어요.');
    if (file.size > 8 * 1024 * 1024) throw new Error('이미지는 8MB 이하여야 해요.');
    const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('game-covers').upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    coverPath = path;
  }
  const id = values.id ?? `${values.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'game'}-${crypto.randomUUID().slice(0, 8)}`;
  const result = values.id
    ? await supabase.from('games').update({ ...values, cover_path: coverPath }).eq('id', id).select('*').single()
    : await supabase.from('games').insert({ ...values, id, cover_path: coverPath, created_by: userId }).select('*').single();
  const { data, error } = result;
  if (error) {
    if (file && coverPath) await supabase.storage.from('game-covers').remove([coverPath]);
    throw error;
  }
  if (file && existing?.cover_path) await supabase.storage.from('game-covers').remove([existing.cover_path]);
  return data as Game;
}
