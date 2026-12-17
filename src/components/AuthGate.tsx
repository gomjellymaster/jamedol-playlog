import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured, friendlyError, type Profile } from '../lib/supabase';
import { PlaylogProvider } from '../lib/PlaylogContext';

export default function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const client = supabase;
    if (!client) { setLoading(false); return; }
    let alive = true;
    const load = async (nextSession: Session | null) => {
      if (!alive) return;
      setSession(nextSession);
      if (!nextSession) { setProfile(null); setLoading(false); return; }
      const { data, error: profileError } = await client.from('profiles').select('*').eq('id', nextSession.user.id).maybeSingle();
      if (!alive) return;
      setProfile(data as Profile | null);
      if (profileError) setError(profileError.message);
      setLoading(false);
    };
    void client.auth.getSession().then(({ data }) => load(data.session));
    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => { queueMicrotask(() => void load(nextSession)); });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function sendLink(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setSending(true); setError(''); setNotice('');
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
    });
    if (authError) setError(friendlyError(authError.message));
    else setNotice('로그인 링크를 이메일로 보냈어요. 받은 편지함을 확인해 주세요.');
    setSending(false);
  }

  if (!isSupabaseConfigured) {
    return <main className="setup-screen"><section className="setup-card">
      <div className="eyebrow">YOUR SHARED GAME SHELF</div>
      <h1>JAMEDOL<br /><span>PLAYLOG</span></h1>
      <p>두 자매만의 게임 서재를 준비하고 있어요.</p>
      <div className="setup-note"><strong>공유 저장소 연결이 필요해요</strong><br />Supabase 프로젝트를 연결하면 게임, 이미지, 댓글, 리뷰가 두 분의 기기에서 함께 보여요. 프로젝트 URL과 publishable key를 연결한 뒤 로그인해 주세요.</div>
      <code>VITE_SUPABASE_URL<br />VITE_SUPABASE_PUBLISHABLE_KEY</code>
    </section></main>;
  }

  if (loading) return <main className="setup-screen"><div className="loader">서재를 여는 중…</div></main>;

  if (session && profile && supabase) {
    return <PlaylogProvider user={session.user as User} profile={profile}>{children}</PlaylogProvider>;
  }

  if (session && !profile) {
    return <main className="setup-screen"><section className="setup-card">
      <div className="eyebrow">INVITE ONLY</div><h1>아직 초대되지<br />않았어요</h1>
      <p>이 이메일은 JAMEDOL PLAYLOG의 두 멤버 목록에 등록되어 있지 않아요. 초대한 이메일 주소로 로그인해 주세요.</p>
      <button className="button button-light" onClick={() => void supabase?.auth.signOut()}>다른 계정으로 로그인</button>
    </section></main>;
  }

  return <main className="setup-screen"><section className="setup-card login-card">
    <div className="eyebrow">TWO SISTERS · ONE LITTLE LIBRARY</div>
    <h1>JAMEDOL<br /><span>PLAYLOG</span></h1>
    <p>우리만의 게임 이야기, 여기서 이어가요.</p>
    <form onSubmit={sendLink} className="login-form">
      <label htmlFor="login-email">이메일 주소</label>
      <input id="login-email" autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="초대받은 이메일" />
      <button className="button button-primary" type="submit" disabled={sending}>{sending ? '보내는 중…' : '로그인 링크 받기'}</button>
    </form>
    {notice && <div className="feedback success">{notice}</div>}{error && <div className="feedback error">{error}</div>}
    <div className="login-footnote">한 번 인증하면 이 브라우저에 로그인 상태가 저장돼요. 로그아웃하거나 브라우저 데이터를 지우기 전까지는 다시 인증할 필요가 없어요.</div>
  </section></main>;
}
