import { Mic, Square } from 'lucide-react';
import './CommentSection.css';

export default function CommentSection({
  post,
  theme,
  commentInput,
  onChangeCommentInput,
  onAppendComment,
  onAddComment,
  voice,
  recorder
}) {
  const isDark = theme?.isDark;
  const commentTargetKey = `comment-${post.id}`;

  return (
    <div className={`comment-section ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* Existing Comments */}
      <div className="comment-list">
        {(post.comments || []).map((c) => (
          <div key={c.id} className="comment-card">

            <div className="comment-header">
              <span className="comment-author">
                {c.author_name}
              </span>

              <span className="comment-language">
                {c.original_language}
              </span>
            </div>

            {c.voice_note_url ? (
              <audio
                src={c.voice_note_url}
                controls
                className="comment-audio"
              />
            ) : (
              <p className="comment-text">
                {c.content}
              </p>
            )}

          </div>
        ))}
      </div>

      {/* Comment Input Area */}
      <div className="comment-input-row">

        <div className="comment-input-container">

          {/* Voice-to-Text Button */}
          <button
            type="button"
            onClick={() =>
              voice.toggleVoiceToText(commentTargetKey, onAppendComment)
            }
            title="Voice-to-Text"
            className={`comment-voice-text-btn ${
              voice.activeVoiceToTextTarget === commentTargetKey
                ? 'recording-active'
                : ''
            }`}
          >
            <Mic className="comment-mic-icon" />
          </button>

          {/* Comment Input */}
          <input
            type="text"
            value={commentInput}
            onChange={(e) => onChangeCommentInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onAddComment()}
            placeholder="Write a comment..."
            className="comment-text-input"
          />

        </div>

        {/* Reply Button */}
        {commentInput.trim() ? (

          <button
            type="button"
            onClick={onAddComment}
            className="comment-reply-btn"
          >
            Reply
          </button>

        ) : recorder.recordingVoiceNoteTarget === commentTargetKey ? (

          /* Stop Recording Button */
          <button
            type="button"
            onClick={recorder.stopVoiceNoteRecording}
            className="comment-stop-recording-btn"
          >
            <Square className="comment-square-icon" />
            <span>{recorder.recordingSeconds}s</span>
          </button>

        ) : (

          /* Start Voice Note Button */
          <button
            type="button"
            onClick={() =>
              recorder.startVoiceNoteRecording(commentTargetKey)
            }
            className="comment-voice-note-btn"
            title="Record Voice Note Comment"
          >
            <Mic className="comment-mic-icon" />
          </button>

        )}

      </div>
    </div>
  );
}