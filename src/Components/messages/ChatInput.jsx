
import { useRef } from 'react';
import {
  Paperclip,
  Mic,
  Smile,
  Send,
  Square
} from 'lucide-react';

import './ChatInputBar.css';

export default function ChatInputBar({
  theme,
  chat,
  voice,
  recorder,
  preferredLanguage
}) {
  const chatFileInputRef = useRef(null);

  const isDark = theme?.isDark;

  return (
    <div className={`chat-input-bar ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* Hidden file input */}
      <input
        ref={chatFileInputRef}
        type="file"
        onChange={chat.handleChatFileUpload}
        className="chat-hidden-file-input"
      />

      {/* Attach file button */}
      <button
        type="button"
        onClick={() => chatFileInputRef.current?.click()}
        className="chat-attach-btn"
        title="Attach Photo, Video or File"
        aria-label="Attach a file"
      >
        <Paperclip className="chat-input-icon" />
      </button>

      {/* Message input container */}
      <div className="chat-message-input-container">

        {/* Voice-to-text button */}
        <button
          type="button"
          onClick={() =>
            voice.toggleVoiceToText('chat', chat.appendToChatInput)
          }
          title="Voice-to-Text"
          aria-label="Voice to text"
          className={`chat-voice-text-btn ${
            voice.activeVoiceToTextTarget === 'chat'
              ? 'chat-recording-active'
              : ''
          }`}
        >
          <Mic className="chat-input-icon" />
        </button>

        {/* Message input */}
        <input
          type="text"
          value={chat.chatInput}
          onChange={(e) =>
            chat.handleChatInputChange(e.target.value)
          }
          onKeyDown={(e) =>
            e.key === 'Enter' &&
            chat.handleSendChatMessage({ text: chat.chatInput })
          }
          placeholder={`Message in ${preferredLanguage}...`}
          className="chat-message-input"
        />

        {/* Emoji picker button */}
        <button
          type="button"
          onClick={() =>
            chat.setShowEmojiPicker(!chat.showEmojiPicker)
          }
          className="chat-emoji-btn"
          title="Open emoji picker"
          aria-label="Open emoji picker"
        >
          <Smile className="chat-input-icon" />
        </button>
      </div>

      {/* Send message or record voice note */}
      {chat.chatInput.trim() ? (
        <button
          type="button"
          onClick={() =>
            chat.handleSendChatMessage({ text: chat.chatInput })
          }
          className="chat-send-btn"
          title="Send message"
          aria-label="Send message"
        >
          <Send className="chat-input-icon" />
        </button>
      ) : recorder.recordingVoiceNoteTarget === 'chat' ? (
        <button
          type="button"
          onClick={recorder.stopVoiceNoteRecording}
          className="chat-stop-recording-btn"
          title="Stop and send voice note"
        >
          <Square className="chat-stop-icon" />
          <span>{recorder.recordingSeconds}s</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => recorder.startVoiceNoteRecording('chat')}
          className="chat-voice-note-btn"
          title="Click to record a voice note"
          aria-label="Record voice note"
        >
          <Mic className="chat-input-icon" />
        </button>
      )}

    </div>
  );
}
