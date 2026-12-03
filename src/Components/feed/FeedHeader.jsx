
import './FeedHeader.css';

export default function FeedHeader({
  theme,
  activeNav,
  feedTab,
  onChangeFeedTab,
  friendsCount
}) {
  const isDark = theme?.isDark;

  return (
    <div className={`feed-header ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* Feed Heading */}
      <div className="feed-heading">
        <h1 className="feed-title">
          {activeNav === 'explore'
            ? 'Videos Feed'
            : 'Your people. Your language.'}
        </h1>

        <p className="feed-description">
          {activeNav === 'explore'
            ? 'Watch real videos posted by people in your community.'
            : 'Share posts, photos, and videos in your language.'}
        </p>
      </div>

      {/* Feed Tabs */}
      {activeNav === 'home' && (
        <div className="feed-tabs">

          <button
            type="button"
            onClick={() => onChangeFeedTab('for_you')}
            className={`feed-tab ${
              feedTab === 'for_you' ? 'active' : ''
            }`}
          >
            Everyone
          </button>

          <button
            type="button"
            onClick={() => onChangeFeedTab('friends')}
            className={`feed-tab ${
              feedTab === 'friends' ? 'active' : ''
            }`}
          >
            Friends ({friendsCount})
          </button>

        </div>
      )}

    </div>
  );
}
