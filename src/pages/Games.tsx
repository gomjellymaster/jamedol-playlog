import { useState } from 'react';
import { gamesData } from '../data/games';
import GameCard from '../components/GameCard';
import './Games.css';

type FilterType = 'ALL' | 'COMPLETED' | 'FAVORITES' | 'CURRENTLY PLAYING';
type SortType = 'RECENT' | 'TITLE' | 'RATING' | 'PLAYTIME';

export default function Games() {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [sortBy, setSortBy] = useState<SortType>('RECENT');
  const [visibleCount, setVisibleCount] = useState(8); // Pagination: load 8 initially, click to load more

  // Helper to parse playtime (e.g., "12h 43m", "185h 30m") to minutes for sorting
  const parsePlaytime = (playtimeStr: string): number => {
    let totalMinutes = 0;
    const hoursMatch = playtimeStr.match(/(\d+)h/);
    const minsMatch = playtimeStr.match(/(\d+)m/);
    if (hoursMatch) totalMinutes += parseInt(hoursMatch[1]) * 60;
    if (minsMatch) totalMinutes += parseInt(minsMatch[1]);
    return totalMinutes;
  };

  // Filter Logic
  const filteredGames = gamesData.filter((game) => {
    switch (filter) {
      case 'COMPLETED':
        return game.status === 'CLEARED';
      case 'FAVORITES':
        return game.isFavorite;
      case 'CURRENTLY PLAYING':
        return game.status === 'CURRENTLY PLAYING' || game.status === 'IN PROGRESS';
      case 'ALL':
      default:
        return true;
    }
  });

  // Sort Logic
  const sortedGames = [...filteredGames].sort((a, b) => {
    switch (sortBy) {
      case 'TITLE':
        return a.title.localeCompare(b.title);
      case 'RATING': {
        const avgA = (a.sujinReview.rating + a.sisterReview.rating) / 2;
        const avgB = (b.sujinReview.rating + b.sisterReview.rating) / 2;
        return avgB - avgA;
      }
      case 'PLAYTIME': {
        const timeA = parsePlaytime(a.playTogether.playtime);
        const timeB = parsePlaytime(b.playTogether.playtime);
        return timeB - timeA;
      }
      case 'RECENT':
      default: {
        const dateA = new Date(a.lastPlayed.replace(/\./g, '-')).getTime();
        const dateB = new Date(b.lastPlayed.replace(/\./g, '-')).getTime();
        return dateB - dateA;
      }
    }
  });

  const displayedGames = sortedGames.slice(0, visibleCount);

  return (
    <div className="page-wrapper games-page fade-in">
      <div className="games-hero">
        <h1 className="display-lg games-title">GAMES ARCHIVE</h1>
        <p className="section-title games-subtitle">EVERY WORLD WE'VE EXPLORED TOGETHER.</p>
      </div>

      {/* Filter and Sort Controls */}
      <div className="controls-bar">
        <div className="filter-tabs">
          {(['ALL', 'COMPLETED', 'FAVORITES', 'CURRENTLY PLAYING'] as FilterType[]).map((tab) => (
            <button
              key={tab}
              className={`filter-tab meta-label ${filter === tab ? 'active' : ''}`}
              onClick={() => {
                setFilter(tab);
                setVisibleCount(8); // Reset pagination on filter change
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="sort-wrapper">
          <label htmlFor="sort-select" className="meta-label sort-label">SORT BY:</label>
          <select
            id="sort-select"
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortType)}
          >
            <option value="RECENT">RECENT</option>
            <option value="TITLE">TITLE</option>
            <option value="RATING">RATING</option>
            <option value="PLAYTIME">PLAYTIME</option>
          </select>
        </div>
      </div>

      {/* Games Grid */}
      {displayedGames.length > 0 ? (
        <div className="games-grid">
          {displayedGames.map((game) => (
            <div key={game.id} className="game-grid-item">
              <GameCard game={game} aspectRatio="poster" />
            </div>
          ))}
        </div>
      ) : (
        <div className="no-results">
          <p className="body-lg">아카이브에 필터링에 맞는 게임이 없습니다.</p>
        </div>
      )}

      {/* Load More Button */}
      {visibleCount < sortedGames.length && (
        <div className="load-more-container">
          <button 
            className="btn btn-primary btn-load-more"
            onClick={() => setVisibleCount(prev => prev + 4)}
          >
            LOAD MORE LOGS
          </button>
        </div>
      )}
    </div>
  );
}
