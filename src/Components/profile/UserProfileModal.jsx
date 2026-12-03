
import { X, MessageCircle, UserPlus, Ban, Languages, MapPin } from 'lucide-react';
import './UserProfileModal.css';

export default function UserProfileModal({
  person,
  theme,
  friendshipStatus,
  onClose,
  onOpenChat,
  onAddFriend,
  onBlock
}) {
  const isDark = theme.isDark;

  return (
    <div
      className="user-profile-overlay"
      onClick={onClose}
    >
      <div
        className={`user-profile-modal ${isDark ? 'dark-mode' : 'light-mode'}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-profile-name"
      >
        {/* HEADER */}
        <div className="user-profile-header">
          <div className="user-profile-heading">
            <img
              src={person.avatar_url}
              alt={person.full_name}
              className="user-profile-avatar"
            />

            <div className="user-profile-heading-info">
              <h3 id="user-profile-name">
                {person.full_name}
              </h3>

              <p className="user-profile-username">
                @{person.username}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="user-profile-close"
            aria-label="Close profile"
          >
            <X size={19} />
          </button>
        </div>

        {/* LOCATION */}
        {person.location && (
          <div className="user-profile-location">
            <MapPin size={15} />
            <span>{person.location}</span>
          </div>
        )}

        {/* LANGUAGE */}
        {person.preferred_language && (
          <div className="user-profile-language">
            <Languages size={16} />
            <span>
              Speaks {person.preferred_language}
            </span>
          </div>
        )}

        {/* BIO */}
        <div className="user-profile-bio-section">
          <h4>About</h4>

          <p className="user-profile-bio">
            {person.bio || 'This user has not added a bio yet.'}
          </p>
        </div>

        {/* ACTION BUTTONS */}
        <div className="user-profile-actions">
          {friendshipStatus === 'friends' ? (
            <button
              onClick={onOpenChat}
              className="user-profile-chat-btn"
            >
              <MessageCircle size={17} />
              Open Chat
            </button>
          ) : (
            <button
              onClick={onAddFriend}
              className="user-profile-add-btn"
            >
              <UserPlus size={17} />
              Add Friend
            </button>
          )}

          <button
            onClick={onBlock}
            className="user-profile-block-btn"
          >
            <Ban size={17} />
            Block
          </button>
        </div>
      </div>
    </div>
  );
}
