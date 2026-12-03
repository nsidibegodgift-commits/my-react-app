
import { Plus, Users, MessageCircle } from 'lucide-react';
import './ChatList.css';

export default function ChatList({ theme, chat, myFriends, groups }) {
  const isDark = theme?.isDark;
  const { activeChatTarget } = chat;

  return (
    <div className={`chat-list ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* Header */}
      <div className="chat-list-header">
        <h2 className="chat-list-title">Chats & Groups</h2>

        <button
          type="button"
          onClick={() => chat.setCreateGroupModalOpen(true)}
          className="chat-new-group-btn"
        >
          <Plus className="chat-list-icon" />
          <span>New Group</span>
        </button>
      </div>

      {/* Search */}
      <div className="chat-list-search">
        <input
          type="text"
          value={chat.messageSearchQuery}
          onChange={(e) => chat.setMessageSearchQuery(e.target.value)}
          placeholder="Search messages..."
          className="chat-list-search-input"
        />
      </div>

      {/* Friends */}
      <section className="chat-list-section">
        <div className="chat-list-section-heading">
          <MessageCircle className="chat-section-icon" />
          <span>Friends (1-on-1)</span>
          <span className="chat-section-count">{myFriends.length}</span>
        </div>

        {myFriends.length === 0 ? (
          <p className="chat-list-empty">
            Add a friend and have them accept your request to start chatting
            one-on-one.
          </p>
        ) : (
          <div className="chat-list-items">
            {myFriends.map((friend) => {
              const isActive = activeChatTarget?.id === friend.id;

              return (
                <button
                  type="button"
                  key={friend.id}
                  onClick={() => chat.openDirectChat(friend)}
                  className={`chat-list-person ${isActive ? 'active' : ''}`}
                >
                  <img
                    src={friend.avatar_url}
                    alt={friend.full_name || 'Friend'}
                    className="chat-person-avatar"
                  />

                  <div className="chat-person-info">
                    <div className="chat-person-name">
                      {friend.full_name}
                    </div>

                    <div className="chat-person-status">
                      {friend.status_text || 'Available to chat'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Groups */}
      <section className="chat-list-section chat-group-section">
        <div className="chat-list-section-heading">
          <Users className="chat-section-icon" />
          <span>Group Chats</span>
          <span className="chat-section-count">{groups.length}</span>
        </div>

        {groups.length === 0 ? (
          <p className="chat-list-empty">
            You haven't joined any groups yet. Create a group to start
            chatting with multiple friends.
          </p>
        ) : (
          <div className="chat-list-items">
            {groups.map((grp) => {
              const isActive = activeChatTarget?.id === grp.id;

              return (
                <button
                  type="button"
                  key={grp.id}
                  onClick={() => chat.openGroupChat(grp)}
                  className={`chat-list-person ${isActive ? 'active' : ''}`}
                >
                  <span className="chat-group-avatar">
                    {(grp.name || 'G').charAt(0).toUpperCase()}
                  </span>

                  <div className="chat-person-info">
                    <div className="chat-person-name">
                      {grp.name}
                    </div>

                    <div className="chat-person-status">
                      {(grp.members || []).length} members
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
