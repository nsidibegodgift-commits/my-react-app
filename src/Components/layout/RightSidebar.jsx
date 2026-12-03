
import { SUPPORTED_LANGUAGES } from '../../config/constants.js';
import { Languages, Users, ChevronRight, MessageCircle, UserPlus } from 'lucide-react';
import './RightSidebar.css';

export default function RightSidebar({
  theme,
  preferredLanguage,
  onChangeLanguage,
  autoTranslate,
  onToggleAutoTranslate,
  discoverPeople,
  getFriendshipStatus,
  onViewProfile,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onOpenChat,
  onSeeAll
}) {
  const { isDark } = theme;

  return (
    <aside className={`right-sidebar ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* LANGUAGE PREFERENCES */}
      <div className="sidebar-card">

        <div className="sidebar-title">
          <Languages size={18} />
          <h3>Your language, your way</h3>
        </div>

        <div className="language-select-wrapper">
          <span className="language-select-label">
            Read & listen in
          </span>

          <select
            value={preferredLanguage}
            onChange={(e) => onChangeLanguage(e.target.value)}
            className="language-select"
          >
            {SUPPORTED_LANGUAGES.map((language) => (
              <option
                key={language.code}
                value={language.code}
              >
                {language.label}
              </option>
            ))}
          </select>
        </div>

        {/* AUTO TRANSLATE */}
        <div className="auto-translate-row">
          <div className="auto-translate-info">
            <span>Auto-translate</span>
            <small>Posts & chats</small>
          </div>

          <button
            type="button"
            onClick={onToggleAutoTranslate}
            className={`translate-toggle ${autoTranslate ? 'enabled' : ''}`}
            role="switch"
            aria-checked={autoTranslate}
            aria-label="Toggle auto-translation"
          >
            <span className="translate-toggle-circle" />
          </button>
        </div>

      </div>

      {/* PEOPLE ON LIDA */}
      <div className="sidebar-card">

        <div className="sidebar-heading">
          <div className="sidebar-title">
            <Users size={18} />
            <h3>People on LIDA</h3>
          </div>

          <button
            onClick={onSeeAll}
            className="sidebar-see-all"
          >
            See all
            <ChevronRight size={14} />
          </button>
        </div>

        {/* EMPTY STATE */}
        {discoverPeople.length === 0 ? (
          <div className="sidebar-empty-state">
            <Users size={28} />

            <p>
              No other users registered yet. Once another user signs up
              on LIDA, they will appear here so you can view their
              profile, add them as a friend, and chat!
            </p>
          </div>
        ) : (

          /* PEOPLE LIST */
          <div className="discover-people-list">

            {discoverPeople.slice(0, 5).map((person) => {
              const status = getFriendshipStatus(person.id);

              return (
                <div
                  key={person.id}
                  className="discover-person"
                >

                  <button
                    onClick={() => onViewProfile(person)}
                    className="discover-person-info"
                  >
                    <img
                      src={person.avatar_url}
                      alt={person.full_name}
                      className="discover-person-avatar"
                    />

                    <div className="discover-person-details">
                      <span className="discover-person-name">
                        {person.full_name}
                      </span>

                      <span className="discover-person-location">
                        {person.location || 'Location not provided'}
                      </span>
                    </div>
                  </button>

                  {/* FRIENDSHIP ACTIONS */}

                  {status === 'friends' ? (
                    <button
                      onClick={() => onOpenChat(person)}
                      className="discover-action-btn chat-action"
                    >
                      <MessageCircle size={13} />
                      Chat
                    </button>

                  ) : status === 'sent' ? (

                    <span className="request-sent-label">
                      Sent
                    </span>

                  ) : status === 'incoming' ? (

                    <button
                      onClick={() =>
                        onAcceptFriendRequest(person.id, person.full_name)
                      }
                      className="discover-action-btn accept-action"
                    >
                      Accept
                    </button>

                  ) : (

                    <button
                      onClick={() => onSendFriendRequest(person)}
                      className="discover-action-btn add-action"
                    >
                      <UserPlus size={13} />
                      Add
                    </button>
                  )}

                </div>
              );
            })}

          </div>
        )}

      </div>

    </aside>
  );
}
