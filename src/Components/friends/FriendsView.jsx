
import './FriendsView.css';

export default function FriendsView({
  theme,
  incomingRequests,
  discoverPeople,
  getFriendshipStatus,
  onAcceptRequest,
  onSendRequest,
  onViewProfile,
  onOpenChat
}) {
  const isDark = theme?.isDark;

  return (
    <div className={`friends-view ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* Incoming friend requests */}
      <section className="friends-section">
        <h2 className="friends-section-title">
          Friend Requests ({incomingRequests.length})
        </h2>

        {incomingRequests.length === 0 ? (
          <p className="friends-empty-text">
            No pending friend requests right now.
          </p>
        ) : (
          <div className="friends-grid">
            {incomingRequests.map((reqUser) => (
              <div className="friend-request-card" key={reqUser.id}>
                <div className="friend-request-info">
                  <img
                    src={reqUser.avatar_url}
                    alt={reqUser.full_name}
                    className="friend-request-avatar"
                  />

                  <div className="friend-user-details">
                    <div className="friend-user-name">
                      {reqUser.full_name}
                    </div>

                    <div className="friend-user-meta">
                      {reqUser.location} • {reqUser.preferred_language}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAcceptRequest(reqUser.id, reqUser.full_name)
                  }
                  className="friend-action-btn friend-primary-btn friend-confirm-btn"
                >
                  Confirm
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Discover people */}
      <section className="friends-section">
        <h2 className="friends-section-title">
          People on LIDA ({discoverPeople.length})
        </h2>

        {discoverPeople.length === 0 ? (
          <div className="friends-empty-card">
            <div className="friends-empty-title">
              No other users have signed up yet
            </div>

            <p className="friends-empty-text">
              Share your app link so another person can create an account.
              Then you can view their profile, add them as a friend, and chat!
            </p>
          </div>
        ) : (
          <div className="friends-grid">
            {discoverPeople.map((person) => {
              const status = getFriendshipStatus(person.id);

              return (
                <div className="discover-person-card" key={person.id}>
                  <div
                    className="discover-person-info"
                    onClick={() => onViewProfile(person)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onViewProfile(person);
                      }
                    }}
                  >
                    <img
                      src={person.avatar_url}
                      alt={person.full_name}
                      className="discover-person-avatar"
                    />

                    <div className="friend-user-details">
                      <div className="discover-person-name">
                        {person.full_name}
                      </div>

                      <div className="friend-user-meta">
                        @{person.username} • {person.preferred_language}
                      </div>

                      <div className="friend-user-meta">
                        {person.location}
                      </div>
                    </div>
                  </div>

                  <div className="discover-person-actions">
                    <button
                      type="button"
                      onClick={() => onViewProfile(person)}
                      className="friend-action-btn friend-outline-btn"
                    >
                      View Profile
                    </button>

                    {status === 'friends' ? (
                      <button
                        type="button"
                        onClick={() => onOpenChat(person)}
                        className="friend-action-btn friend-primary-btn"
                      >
                        Message
                      </button>
                    ) : status === 'sent' ? (
                      <button
                        type="button"
                        disabled
                        className="friend-action-btn friend-disabled-btn"
                      >
                        Request Sent
                      </button>
                    ) : status === 'incoming' ? (
                      <button
                        type="button"
                        onClick={() =>
                          onAcceptRequest(person.id, person.full_name)
                        }
                        className="friend-action-btn friend-primary-btn"
                      >
                        Accept Request
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSendRequest(person)}
                        className="friend-action-btn friend-primary-btn"
                      >
                        Add Friend
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
