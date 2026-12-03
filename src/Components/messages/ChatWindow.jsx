
import { Lock, Phone, Video, X } from 'lucide-react';
import { EMOJI_STICKERS } from '../../config/constants.js';
import { translateText } from '../../utils/translate.js';
import MessageBubble from './MessageBubble.jsx';
import ChatInputBar from './ChatInputBar.jsx';
import './ChatWindow.css';

export default function ChatWindow({
  theme,
  currentUser,
  chat,
  preferredLanguage,
  autoTranslate,
  speech,
  voice,
  recorder,
  call,
  triggerToast
}) {
  const isDark = theme?.isDark;
  const { activeChatTarget } = chat;

  // Empty state when no chat is selected
  if (!activeChatTarget) {
    return (
      <div className={`chat-window chat-empty-window ${isDark ? 'dark-mode' : 'light-mode'}`}>

        <div className="chat-empty-content">
          <div className="chat-empty-icon">
            <Lock />
          </div>

          <h2 className="chat-empty-title">
            End-to-End Encrypted Messaging
          </h2>

          <p className="chat-empty-description">
            Select a friend or group chat on the left to send messages,
            WhatsApp-style voice notes, or start a voice/video call.
          </p>
        </div>

      </div>
    );
  }

  return (
    <div className={`chat-window ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* ================================
          CHAT HEADER
      ================================= */}

      <div className="chat-window-header">

        {/* Chat user information */}
        <div className="chat-header-user">

          {activeChatTarget.avatar ? (
            <img
              src={activeChatTarget.avatar}
              alt={activeChatTarget.name || 'Chat avatar'}
              className="chat-header-avatar"
            />
          ) : (
            <div className="chat-header-avatar-fallback">
              {(activeChatTarget.name || 'G').charAt(0).toUpperCase()}
            </div>
          )}

          <div className="chat-header-user-info">

            <div className="chat-header-name-row">
              <h2 className="chat-header-name">
                {activeChatTarget.name}
              </h2>

              <Lock
                className="chat-header-lock"
                title="End-to-end encrypted"
              />
            </div>

            <div className="chat-header-subtitle">
              {chat.isTypingIndicator
                ? 'Typing...'
                : `Speaks ${activeChatTarget.lang || 'Unknown language'}`}
            </div>

          </div>
        </div>

        {/* Header actions */}
        <div className="chat-header-actions">

          {/* Disappearing message timer */}
          <select
            value={chat.disappearingTimer}
            onChange={(e) => {
              chat.setDisappearingTimer(Number(e.target.value));
              triggerToast('Disappearing message timer updated');
            }}
            title="Disappearing messages timer"
            className="chat-disappearing-select"
          >
            <option value={0}>Timer: Off</option>
            <option value={30}>Disappear: 30s</option>
            <option value={3600}>Disappear: 1h</option>
          </select>

          {/* Voice call */}
          <button
            type="button"
            onClick={() => call.startCall('voice', activeChatTarget)}
            className="chat-header-action-btn chat-voice-call-btn"
            title="Voice Call"
          >
            <Phone />
          </button>

          {/* Video call */}
          <button
            type="button"
            onClick={() =>
              call.startCall(
                activeChatTarget.type === 'group' ? 'group' : 'video',
                activeChatTarget
              )
            }
            className="chat-header-action-btn chat-video-call-btn"
            title="Video Call"
          >
            <Video />
          </button>

        </div>
      </div>

      {/* ================================
          MESSAGES AREA
      ================================= */}

      <div className="chat-messages-area">

        {chat.activeThreadMessages.length === 0 ? (

          <div className="chat-no-messages">
            <div className="chat-no-messages-icon">
              <Lock />
            </div>

            <p>No messages yet.</p>

            <span>
              Say hello using text, Voice-to-Text, or a Voice Note!
            </span>
          </div>

        ) : (

          <div className="chat-messages-list">

            {chat.activeThreadMessages.map((m) => {

              const isMe = m.sender_id === currentUser.id;

              const translated =
                autoTranslate &&
                m.original_language !== preferredLanguage
                  ? translateText(
                      m.content,
                      m.original_language,
                      preferredLanguage
                    )
                  : m.content;

              return (
                <MessageBubble
                  key={m.id}
                  message={m}
                  isMe={isMe}
                  translated={translated}
                  theme={theme}
                  onReply={() => chat.setReplyingToMessage(m)}
                  onSpeak={() =>
                    speech.handleToggleSpeech(
                      m.id,
                      translated,
                      preferredLanguage
                    )
                  }
                />
              );
            })}

          </div>
        )}

      </div>

      {/* ================================
          REPLY BANNER
      ================================= */}

      {chat.replyingToMessage && (

        <div className="chat-reply-banner">

          <div className="chat-reply-content">
            <span className="chat-reply-label">
              Replying to:
            </span>

            <span className="chat-reply-message">
              {chat.replyingToMessage.content}
            </span>
          </div>

          <button
            type="button"
            onClick={() => chat.setReplyingToMessage(null)}
            className="chat-reply-close"
            title="Cancel reply"
          >
            <X />
          </button>

        </div>
      )}

      {/* ================================
          EMOJI PICKER
      ================================= */}

      {chat.showEmojiPicker && (

        <div className="chat-emoji-picker">

          {EMOJI_STICKERS.map((em) => (

            <button
              key={em}
              type="button"
              onClick={() => chat.setChatInput((prev) => prev + em)}
              className="chat-emoji-item"
            >
              {em}
            </button>

          ))}

        </div>
      )}

      {/* ================================
          CHAT INPUT
      ================================= */}

      <ChatInputBar
        theme={theme}
        chat={chat}
        voice={voice}
        recorder={recorder}
        preferredLanguage={preferredLanguage}
      />

    </div>
  );
}
