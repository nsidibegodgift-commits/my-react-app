
import { Reply, Volume2, CheckCheck } from 'lucide-react';
import './MessageBubble.css';

export default function MessageBubble({
  message: m,
  isMe,
  translated,
  theme,
  onReply,
  onSpeak
}) {
  const { isDark } = theme;

  return (
    <div className={`message-row ${isMe ? 'message-row-right' : 'message-row-left'}`}>
      <div
        className={`message-bubble ${
          isMe
            ? 'message-bubble-sent'
            : isDark
              ? 'message-bubble-received-dark'
              : 'message-bubble-received-light'
        }`}
      >
        {m.reply_to_text && (
          <div className="message-reply-preview">
            Replying to: {m.reply_to_text}
          </div>
        )}

        {!isMe && (
          <div className="message-sender-name">
            {m.sender_name}
          </div>
        )}

        {m.voice_note_url ? (
          <audio
            src={m.voice_note_url}
            controls
            className="message-audio"
          />
        ) : m.media_url ? (
          m.media_type === 'video' ? (
            <video
              src={m.media_url}
              controls
              className="message-video"
            />
          ) : m.media_type === 'image' ? (
            <img
              src={m.media_url}
              alt="Attachment"
              className="message-image"
            />
          ) : (
            <a
              href={m.media_url}
              target="_blank"
              rel="noreferrer"
              className="message-file-link"
            >
              📎 {m.content}
            </a>
          )
        ) : (
          <div className="message-text">
            {isMe ? m.content : translated}
          </div>
        )}

        <div className="message-footer">
          <span className="message-language">
            {m.original_language}
          </span>

          <div className="message-actions">
            <button
              type="button"
              onClick={onReply}
              className="message-action-btn"
              title="Reply"
              aria-label="Reply to message"
            >
              <Reply size={13} />
            </button>

            {!isMe && (
              <button
                type="button"
                onClick={onSpeak}
                className="message-action-btn"
                title="Listen"
                aria-label="Listen to message"
              >
                <Volume2 size={13} />
              </button>
            )}

            {isMe && (
              <CheckCheck className="message-read-icon" size={15} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
