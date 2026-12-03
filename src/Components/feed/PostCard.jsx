
import { useState, useEffect } from 'react';
import {
  Volume2,
  Heart,
  MessageSquare,
  Share2,
  Bookmark
} from 'lucide-react';

import { translateText } from '../../utils/translate.js';
import CommentSection from './CommentSection.jsx';
import './PostCard.css';

export default function PostCard({
  post,
  theme,
  supabase,
  textSizeClass,
  preferredLanguage,
  autoTranslate,
  speech,
  isLiked,
  isSaved,
  commentsOpen,
  commentInput,
  onToggleLike,
  onToggleSave,
  onToggleComments,
  onChangeCommentInput,
  onAppendComment,
  onAddComment,
  onShare,
  voice,
  recorder
}) {
  const isDark = theme?.isDark;

  const [showingOriginal, setShowingOriginal] = useState(false);
  const [translatedContent, setTranslatedContent] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  const targetLang = preferredLanguage;

  const isTranslated =
    autoTranslate &&
    post.original_language !== targetLang;

  useEffect(() => {
    let cancelled = false;

    async function loadTranslation() {
      if (!isTranslated) {
        setTranslatedContent('');
        setIsTranslating(false);
        return;
      }

      // Show the exact language values being sent
      console.log('LIDA TRANSLATION DEBUG:', {
        originalLanguage: post.original_language,
        preferredLanguage: preferredLanguage,
        targetLanguage: targetLang,
        autoTranslate: autoTranslate
      });

      setIsTranslating(true);
      setTranslatedContent('');

      try {
        const result = await translateText(
          post.content,
          post.original_language,
          targetLang,
          supabase
        );

        if (!cancelled) {
          setTranslatedContent(result || '');
        }
      } catch (error) {
        console.error('Post translation failed:', error);
      } finally {
        if (!cancelled) {
          setIsTranslating(false);
        }
      }
    }

    loadTranslation();

    return () => {
      cancelled = true;
    };
  }, [
    post.content,
    post.original_language,
    targetLang,
    preferredLanguage,
    autoTranslate,
    isTranslated,
    supabase
  ]);

  const displayedContent =
    isTranslated && !showingOriginal
      ? translatedContent || post.content
      : post.content;

  return (
    <article className={`post-card ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* POST HEADER */}
      <div className="post-header">

        <div className="post-author">

          <img
            src={post.author_avatar}
            alt={post.author_name}
            className="post-author-avatar"
          />

          <div className="post-author-info">

            <div className="post-author-name">
              {post.author_name}
            </div>

            <div className="post-author-meta">
              @{post.author_username} • Written in {post.original_language}
            </div>

          </div>
        </div>

        {/* TEXT TO SPEECH BUTTON */}
        <button
          type="button"
          onClick={() =>
            speech.handleToggleSpeech(
              post.id,
              displayedContent,
              targetLang
            )
          }
          className="post-listen-btn"
        >
          <Volume2 className="post-action-icon" />

          <span>
            {speech.playingId === post.id ? 'Stop' : 'Listen'}
          </span>
        </button>

      </div>

      {/* TRANSLATION INFORMATION */}
      {isTranslated && (
        <div className="post-translation-info">

          <span className="post-translation-label">
            {isTranslating
              ? `Translating to ${targetLang}...`
              : `Translated to ${targetLang}`}
          </span>

          <button
            type="button"
            onClick={() => setShowingOriginal(!showingOriginal)}
            className="post-original-toggle"
          >
            • {showingOriginal
              ? 'Show translation'
              : `Show original ${post.original_language}`}
          </button>

        </div>
      )}

      {/* POST CONTENT */}
      <p className={`post-content ${textSizeClass || ''}`}>
        {displayedContent}
      </p>

      {/* POST MEDIA */}
      {post.media_url && (
        <div className="post-media-container">

          {post.media_type === 'video' ? (

            <video
              src={post.media_url}
              controls
              playsInline
              className="post-media"
            />

          ) : (

            <img
              src={post.media_url}
              alt="Post"
              className="post-media"
            />

          )}

        </div>
      )}

      {/* POST ACTIONS */}
      <div className="post-actions">

        {/* LIKE */}
        <button
          type="button"
          onClick={onToggleLike}
          className={`post-action-btn ${
            isLiked ? 'post-action-active' : ''
          }`}
        >
          <Heart
            className={`post-action-icon ${isLiked ? 'post-icon-filled' : ''}`}
          />

          <span>
            Like ({post.likes_count || 0})
          </span>
        </button>

        {/* COMMENT */}
        <button
          type="button"
          onClick={onToggleComments}
          className="post-action-btn"
        >
          <MessageSquare className="post-action-icon" />

          <span>
            Comment ({post.comments_count || 0})
          </span>
        </button>

        {/* SHARE */}
        <button
          type="button"
          onClick={onShare}
          className="post-action-btn"
        >
          <Share2 className="post-action-icon" />

          <span>
            Share
          </span>
        </button>

        {/* SAVE */}
        <button
          type="button"
          onClick={onToggleSave}
          className={`post-action-btn post-save-btn ${
            isSaved ? 'post-action-active' : ''
          }`}
        >
          <Bookmark
            className={`post-action-icon ${isSaved ? 'post-icon-filled' : ''}`}
          />

          <span>
            {isSaved ? 'Saved' : 'Save'}
          </span>
        </button>

      </div>

      {/* COMMENTS SECTION */}
      {commentsOpen && (
        <CommentSection
          post={post}
          theme={theme}
          commentInput={commentInput}
          onChangeCommentInput={onChangeCommentInput}
          onAppendComment={onAppendComment}
          onAddComment={onAddComment}
          voice={voice}
          recorder={recorder}
        />
      )}

    </article>
  );
}
