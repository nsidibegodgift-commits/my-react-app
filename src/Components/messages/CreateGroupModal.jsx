
import { X, Users, UserPlus, Check } from 'lucide-react';
import './CreateGroupModal.css';

export default function CreateGroupModal({ theme, chat, myFriends }) {
  const isDark = theme?.isDark;
  const { newGroupForm, setNewGroupForm } = chat;

  const onClose = () => chat.setCreateGroupModalOpen(false);

  return (
    <div
      className={`create-group-overlay ${isDark ? 'dark-mode' : 'light-mode'}`}
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={chat.handleCreateGroup}
        className="create-group-modal"
      >

        {/* Modal Header */}
        <div className="create-group-header">

          <div className="create-group-heading">
            <div className="create-group-heading-icon">
              <Users />
            </div>

            <div>
              <h2>Create Group Chat</h2>
              <p>Bring your friends together</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="create-group-close-btn"
            title="Close modal"
          >
            <X />
          </button>

        </div>

        {/* Modal Content */}
        <div className="create-group-body">

          {/* Group Name */}
          <div className="create-group-field">

            <label htmlFor="group-name">
              Group Name
            </label>

            <input
              id="group-name"
              type="text"
              required
              maxLength={50}
              placeholder="e.g. Family Group or Tech Builders"
              value={newGroupForm.name}
              onChange={(e) =>
                setNewGroupForm({
                  ...newGroupForm,
                  name: e.target.value
                })
              }
              className="create-group-name-input"
            />

            <span className="create-group-hint">
              Choose a name your group members will recognize.
            </span>

          </div>

          {/* Friend Selection */}
          <div className="create-group-field">

            <div className="create-group-friends-heading">
              <div>
                <label>Add Friends to Group</label>
                <p>Select people you want to include.</p>
              </div>

              <span className="create-group-selected-count">
                {newGroupForm.selectedMemberIds.length} selected
              </span>
            </div>

            {myFriends.length === 0 ? (

              <div className="create-group-empty">
                <UserPlus />
                <p>No friends available yet.</p>
                <span>
                  Add friends first to include them in a group chat.
                </span>
              </div>

            ) : (

              <div className="create-group-friends-list">

                {myFriends.map((friend) => {

                  const isSelected =
                    newGroupForm.selectedMemberIds.includes(friend.id);

                  return (
                    <label
                      key={friend.id}
                      className={`create-group-friend ${
                        isSelected ? 'selected' : ''
                      }`}
                    >

                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) =>
                          chat.toggleGroupMember(
                            friend.id,
                            e.target.checked
                          )
                        }
                        className="create-group-checkbox"
                      />

                      <span className="create-group-friend-avatar">
                        {friend.avatar_url ? (
                          <img
                            src={friend.avatar_url}
                            alt=""
                          />
                        ) : (
                          (friend.full_name || '?')
                            .charAt(0)
                            .toUpperCase()
                        )}
                      </span>

                      <span className="create-group-friend-name">
                        {friend.full_name}
                      </span>

                      <span className="create-group-check-icon">
                        <Check />
                      </span>

                    </label>
                  );
                })}

              </div>

            )}

          </div>

        </div>

        {/* Modal Footer */}
        <div className="create-group-footer">

          <button
            type="button"
            onClick={onClose}
            className="create-group-cancel-btn"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="create-group-submit-btn"
          >
            <Users />
            <span>Create Group</span>
          </button>

        </div>

      </form>
    </div>
  );
}
