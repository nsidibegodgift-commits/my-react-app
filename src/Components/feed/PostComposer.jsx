
import { useRef } from 'react';
import { Mic, Image as ImageIcon, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../config/constants.js';
import './PostComposer.css';

export default function PostComposer({
  theme,
  currentUser,
  feed,
  composerLang,
  onChangeComposerLang,
  voice
}) {
  const isDark = theme?.isDark;
  const postFileInputRef = useRef(null);

  return (
    <form
      onSubmit={feed.handlePublishPost}
      className={`post-composer ${isDark ? 'dark-mode' : 'light-mode'}`}
    >

      {/* POST INPUT AREA */}
      <div className="composer-input-row">

        <img
          src={currentUser.avatar_url}
          alt={currentUser.full_name}
          className="composer-avatar"
        />

        <div className="composer-text-container">

          {/* VOICE-TO-TEXT BUTTON */}
          <button
            type="button"
            onClick={() =>
              voice.toggleVoiceToText('composer', feed.appendToComposer)
            }
            title="Voice-to-Text (Speak to write)"
            className={`composer-voice-btn ${
              voice.activeVoiceToTextTarget === 'composer'
                ? 'recording-active'
                : ''
            }`}
          >
            <Mic className="composer-mic-icon" />
          </button>

          {/* TEXTAREA */}
          <textarea
            rows={2}
            value={feed.composerText}
            onChange={(e) => feed.setComposerText(e.target.value)}
            placeholder={`What's on your mind, ${currentUser.first_name || currentUser.full_name}? Speak or type...`}
            className="composer-textarea"
          />

        </div>
      </div>

      {/* MEDIA PREVIEW */}
      {feed.composerMedia && (
        <div className="composer-media-preview">

          {feed.composerMedia.type === 'video' ? (

            <video
              src={feed.composerMedia.url}
              controls
              className="composer-preview-media"
            />

          ) : (

            <img
              src={feed.composerMedia.url}
              alt="Preview"
              className="composer-preview-media"
            />

          )}

          {/* REMOVE MEDIA BUTTON */}
          <button
            type="button"
            onClick={() => feed.setComposerMedia(null)}
            className="composer-remove-media-btn"
            title="Remove media"
          >
            <X className="composer-remove-icon" />
          </button>

        </div>
      )}

      {/* COMPOSER FOOTER */}
      <div className="composer-footer">

        <div className="composer-footer-left">

          {/* HIDDEN FILE INPUT */}
          <input
            ref={postFileInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={feed.handlePostMediaSelect}
            className="composer-file-input"
          />

          {/* UPLOAD BUTTON */}
          <button
            type="button"
            onClick={() => postFileInputRef.current?.click()}
            className="composer-upload-btn"
          >
            <ImageIcon className="composer-upload-icon" />

            <span>Upload Photo / Video</span>
          </button>

          {/* LANGUAGE SELECT */}
          <select
            value={composerLang}
            onChange={(e) => onChangeComposerLang(e.target.value)}
            className="composer-language-select"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option
                key={l.code}
                value={l.code}
                className="composer-language-option"
              >
                {l.label}
              </option>
            ))}
          </select>

        </div>

        {/* PUBLISH BUTTON */}
        <button
          type="submit"
          disabled={feed.isPosting}
          className="composer-submit-btn"
        >
          {feed.isPosting ? 'Publishing...' : 'Post'}
        </button>

      </div>

    </form>
  );
}
