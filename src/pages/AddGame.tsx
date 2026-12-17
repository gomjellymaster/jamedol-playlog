import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Sparkles } from 'lucide-react';
import GameForm from '../components/GameForm';
import { usePlaylog } from '../lib/PlaylogContext';
import { ensurePlaylist } from '../lib/helpers';
import { supabase } from '../lib/supabase';

export default function AddGame() {
  const { profile, refreshGames } = usePlaylog();
  const navigate = useNavigate();
  const [playlistError, setPlaylistError] = useState('');

  async function saved(game: Parameters<Parameters<typeof GameForm>[0]['onSaved']>[0], addToPlaylist: boolean, month: string) {
    if (addToPlaylist && supabase) {
      try {
        const playlist = await ensurePlaylist(month, profile.id);
        const { error } = await supabase.from('playlist_games').upsert({ playlist_id: playlist.id, game_id: game.id, added_by: profile.id }, { onConflict: 'playlist_id,game_id', ignoreDuplicates: true });
        if (error) throw error;
      } catch (error) {
        setPlaylistError(`게임은 저장했지만 플레이리스트에 추가하지 못했어요: ${error instanceof Error ? error.message : ''}`);
      }
    }
    await refreshGames();
    navigate(`/games/${game.id}`);
  }

  return <div className="page-wrap page-narrow fade-in">
    <Link className="back-link" to="/library"><ChevronLeft size={17} /> 라이브러리</Link>
    <div className="page-heading"><div className="eyebrow"><Sparkles size={14} /> A NEW STORY BEGINS</div><h1>게임을<br /><span>더해요</span></h1><p>함께하고 싶은 게임도, 이미 나눈 기억도 이곳에 담아두세요.</p></div>
    {playlistError && <div className="feedback error">{playlistError}</div>}
    <section className="panel"><GameForm userId={profile.id} includePlaylist onSaved={(game, addToPlaylist, month) => void saved(game, addToPlaylist, month)} /></section>
  </div>;
}
