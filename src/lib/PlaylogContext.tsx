import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, type Game, type Profile } from './supabase';
import { staticCover } from './helpers';

interface PlaylogContextValue {
  user: User;
  profile: Profile;
  games: Game[];
  loadingGames: boolean;
  error: string;
  refreshGames: () => Promise<void>;
}

const PlaylogContext = createContext<PlaylogContextValue | null>(null);

export function PlaylogProvider({ user, profile, children }: { user: User; profile: Profile; children: ReactNode }) {
  const [games, setGames] = useState<Game[]>([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [error, setError] = useState('');

  const refreshGames = useCallback(async () => {
    if (!supabase) return;
    setLoadingGames(true);
    const { data, error: queryError } = await supabase.from('games').select('*').order('created_at', { ascending: false });
    if (queryError) {
      setError(queryError.message);
      setLoadingGames(false);
      return;
    }
    const rows = (data ?? []) as Game[];
    const { data: profileRows } = await supabase.from('profiles').select('*');
    const profiles = (profileRows ?? []) as Profile[];
    const resolved = await Promise.all(rows.map(async (game) => {
      const createdByProfile = profiles.find((profileRow) => profileRow.id === game.created_by) ?? null;
      if (!game.cover_path) return { ...game, created_by_profile: createdByProfile, cover_url: staticCover(game.id) || null };
      const { data: signed, error: signedError } = await supabase!.storage.from('game-covers').createSignedUrl(game.cover_path, 60 * 60);
      return { ...game, created_by_profile: createdByProfile, cover_url: signedError ? (staticCover(game.id) || null) : ((signed?.signedUrl ?? staticCover(game.id)) || null) };
    }));
    setGames(resolved);
    setError('');
    setLoadingGames(false);
  }, []);

  useEffect(() => {
    void refreshGames();
    if (!supabase) return;
    const channel = supabase.channel('playlog-games')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'games' }, () => void refreshGames())
      .subscribe();
    return () => { void supabase?.removeChannel(channel); };
  }, [refreshGames]);

  const value = useMemo(() => ({ user, profile, games, loadingGames, error, refreshGames }), [user, profile, games, loadingGames, error, refreshGames]);
  return <PlaylogContext.Provider value={value}>{children}</PlaylogContext.Provider>;
}

export function usePlaylog() {
  const value = useContext(PlaylogContext);
  if (!value) throw new Error('usePlaylog must be used inside PlaylogProvider');
  return value;
}
