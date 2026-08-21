import './About.css';

export default function About() {
  return (
    <div className="page-wrapper about-page fade-in">
      <div className="about-hero">
        <h1 className="display-lg about-title">SISTER DIARY</h1>
        <p className="section-title about-subtitle">TWO SISTERS. ONE GAME AT A TIME.</p>
      </div>

      <div className="about-grid">
        {/* Concept statement */}
        <section className="about-section concept-section col-12">
          <blockquote className="concept-quote">
            "우리는 게임의 그래픽이나 컨트롤보다, 함께 플레이하며 지른 비명과 요리 타이머 때문에 싸웠던 기억을 더 소중히 여깁니다."
          </blockquote>
          <p className="body-lg concept-paragraph">
            <strong>JAMEDOL PLAYLOG</strong>는 두 자매가 방바닥에 엎드려 게임 패드를 나누어 쥐고 기록해 온 내밀한 아카이브입니다.
            험난한 소울라이크 세계의 최전선에서 보스를 물리친 짜릿함부터, 평화로운 무인도에서 꽃밭을 밟았다는 이유로 소란을 피운 소소한 일상까지,
            우리가 함께 탐험해 온 모든 디지털 공간을 예술적인 형태의 기록으로 보관합니다.
          </p>
        </section>

        {/* Players details */}
        <section className="about-section players-section col-12">
          <h2 className="section-title-editorial players-title">THE SISTERS</h2>
          <div className="players-grid">
            {/* Sujin */}
            <div className="player-profile-card">
              <div className="player-profile-header">
                <span className="profile-tag meta-label">PLAYER 1</span>
                <span className="profile-alias">THE COMPLETIONIST</span>
              </div>
              <h3 className="profile-name">SUJIN</h3>
              <p className="body-md profile-desc">
                스토리와 깊은 세계관, 그리고 극악의 난이도에 환장하는 행동대장.
                게임이 시작되면 키보드를 잡거나 메인 패드를 쥔 채 보스의 무브셋을 필사적으로 외웁니다. 
                언니로서 언제나 동생을 지켜내야 한다는 책임감(혹은 고집)을 가지고 플레이합니다.
              </p>
            </div>

            {/* Sister */}
            <div className="player-profile-card">
              <div className="player-profile-header">
                <span className="profile-tag meta-label">PLAYER 2</span>
                <span className="profile-alias">THE TOURIST</span>
              </div>
              <h3 className="profile-name">SISTER</h3>
              <p className="body-md profile-desc">
                귀여운 그래픽, 아기자기한 브금, 그리고 평화로운 풍경을 사랑하는 방랑자.
                엘든 링에서도 전투보다는 말 타고 단풍 구경하는 것을 더 즐기며, 
                언니가 보스방에서 절규할 때 바로 옆에서 생과일 주스를 마시며 조언(을 빙자한 훈수)을 날리는 데 최적화되어 있습니다.
              </p>
            </div>
          </div>
        </section>

        {/* Technical setup */}
        <section className="about-section setup-section col-12">
          <h2 className="section-title-editorial setup-title">OUR STATION</h2>
          <div className="setup-grid">
            <div className="setup-item">
              <span className="setup-label meta-label">HARDWARE</span>
              <span className="setup-val">PlayStation 5, Nintendo Switch, Custom PC</span>
            </div>
            <div className="setup-item">
              <span className="setup-label meta-label">DISPLAY</span>
              <span className="setup-val">4K HDR Laser Projector (120-inch Screen)</span>
            </div>
            <div className="setup-item">
              <span className="setup-label meta-label">SOUND</span>
              <span className="setup-val">5.1ch Cinematic Soundbar</span>
            </div>
            <div className="setup-item">
              <span className="setup-label meta-label">ESSENTIALS</span>
              <span className="setup-val">Cozy floor pillows, Iced Americano, Screaming space</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
