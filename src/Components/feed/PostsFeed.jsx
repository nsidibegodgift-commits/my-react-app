
import PostCard from './PostCard.jsx';
import './PostsFeed.css';

export default function PostsFeed({
  theme,
  activeNav,
  feed,
  lang,
  speech,
  voice,
  recorder,
  textSizeClass,
  triggerToast,
  supabase
}) {
  const { visiblePosts } = feed;
  const isDark = theme?.isDark;

  return (
    <div className={`posts-feed ${isDark ? 'dark-mode' : 'light-mode'}`}>
      {visiblePosts.length === 0 ? (
        <div className="posts-empty-state">
          <div className="posts-empty-title">
            No posts yet
          </div>

          <p className="posts-empty-description">
            {activeNav === 'saved'
              ? 'You have not saved any photo or video posts yet.'
              : activeNav === 'explore'
              ? 'No videos have been uploaded yet. Upload a video from the Home Feed to see it here!'
              : 'Be the first to share a post, photo, or video above—or invite others to sign up!'}
          </p>
        </div>
      ) : (
        visiblePosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            theme={theme}
            textSizeClass={textSizeClass}
            preferredLanguage={lang.preferredLanguage}
            autoTranslate={lang.autoTranslate}
            speech={speech}
            isLiked={feed.likedPostIds.includes(post.id)}
            isSaved={feed.savedPostIds.includes(post.id)}
            commentsOpen={feed.openCommentsPostId === post.id}
            commentInput={feed.commentInputs[post.id] || ''}
            onToggleLike={() => feed.handleToggleLike(post)}
            supabase={supabase}
            onToggleSave={() => feed.handleToggleSave(post.id)}
            onToggleComments={() =>
              feed.setOpenCommentsPostId(
                feed.openCommentsPostId === post.id
                  ? null
                  : post.id
              )
            }
            onChangeCommentInput={(value) =>
              feed.setCommentInput(post.id, value)
            }
            onAppendComment={(spoken) =>
              feed.appendToComment(post.id, spoken)
            }
            onAddComment={() =>
              feed.handleAddComment(post.id)
            }
            onShare={() =>
              triggerToast('Post link copied to share!')
            }
            voice={voice}
            recorder={recorder}
          />
        ))
      )}
    </div>
  );
}
