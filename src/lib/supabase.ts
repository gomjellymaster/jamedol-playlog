import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);
export const supabase = isSupabaseConfigured ? createClient(url, publishableKey, {
  auth: {
    // Keep the Supabase session across reloads and browser restarts on this device.
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    ...(typeof window !== 'undefined' ? { storage: window.localStorage } : {}),
  },
}) : null;

export type PlayerName = 'SUJIN' | 'SISTER' | 'BOTH';
export type GameStatus = 'WANT_TO_PLAY' | 'PLANNED' | 'PLAYING' | 'CLEARED' | 'DROPPED';

export interface Profile {
  id: string;
  display_name: string;
  player_key: 'SUJIN' | 'SISTER';
  created_at: string;
}

export interface Game {
  id: string;
  title: string;
  cover_path: string | null;
  cover_url?: string | null;
  genre: string;
  platform: string;
  description: string;
  recommended_by: PlayerName;
  recommendation_reason: string;
  status: GameStatus;
  created_by: string | null;
  created_by_profile?: Profile | null;
  created_at: string;
  updated_at: string;
}

export interface Playlist {
  id: string;
  month: string;
  title: string;
  subtitle: string;
}

export interface PlaylistEntry {
  id: string;
  game_id: string;
  sort_order: number;
  game: Game;
}

export interface GameComment {
  id: string;
  game_id: string;
  author_id: string;
  parent_id: string | null;
  body: string;
  created_at: string;
  updated_at: string;
  author?: Profile;
}

export interface GameReview {
  id: string;
  game_id: string;
  author_id: string | null;
  author_name: string;
  rating: number;
  one_line: string;
  body: string;
  quote: string;
  created_at: string;
  updated_at: string;
  author?: Profile | null;
}

export interface PlaySession {
  id: string;
  game_id: string;
  started_on: string | null;
  finished_on: string | null;
  duration: string;
  platform: string;
  players: string;
  status: string;
}

export interface GameMoment {
  id: string;
  game_id: string;
  screenshot_path: string;
  played_on: string | null;
  caption: string;
  player_tag: PlayerName;
  screenshot_url?: string | null;
}

export const STATUS_LABELS: Record<GameStatus, string> = {
  WANT_TO_PLAY: '하고 싶어요',
  PLANNED: '플레이 예정',
  PLAYING: '플레이 중',
  CLEARED: '클리어',
  DROPPED: '중도 하차',
};

export const PLAYER_LABELS: Record<PlayerName, string> = {
  SUJIN: '수진',
  SISTER: '언니',
  BOTH: '둘이 함께',
};

export function friendlyError(message: string) {
  if (/Invalid login credentials/i.test(message)) return '로그인 정보를 확인해 주세요.';
  if (/Email not confirmed/i.test(message)) return '이메일 인증을 완료한 뒤 다시 로그인해 주세요.';
  return message;
}
