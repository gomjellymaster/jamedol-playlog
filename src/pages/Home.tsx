import Hero from '../components/Hero';
import PlayStats from '../components/PlayStats';
import RecentGames from '../components/RecentGames';
import PlaylogMoment from '../components/PlaylogMoment';
import Favorites from '../components/Favorites';

export default function Home() {
  return (
    <div className="home-page">
      <Hero />
      <div className="page-wrapper" style={{ paddingTop: 0 }}>
        <PlayStats />
        <RecentGames />
        <PlaylogMoment />
        <Favorites />
      </div>
    </div>
  );
}
