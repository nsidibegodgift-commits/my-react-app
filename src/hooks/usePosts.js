
import { useState, useMemo, useEffect } from 'react';

import {
  STORAGE_KEYS,
  STORAGE_BUCKET
} from '../config/constants.js';

import { updateLocalCollection } from '../utils/storage.js';

export function usePosts({
  supabase,
  currentUser,
  posts,
  setPosts,
  composerLang,
  preferredLanguage,
  activeNav,
  feedTab,
  searchQuery,
  myFriends,
  triggerToast
}) {
  const [composerText, setComposerText] = useState('');
  const [composerMedia, setComposerMedia] = useState(null);
  const [isPosting, setIsPosting] = useState(false);

  const [likedPostIds, setLikedPostIds] = useState([]);
  const [savedPostIds, setSavedPostIds] = useState([]);

  // NEW: STORE TOTAL LIKE COUNTS
  const [likeCounts, setLikeCounts] = useState({});

  const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});

  // LOAD LIKES AND SAVED POSTS FROM SUPABASE
  useEffect(() => {
    if (!supabase || !currentUser?.id) {
      setLikedPostIds([]);
      setSavedPostIds([]);
      setLikeCounts({});
      return;
    }

    let cancelled = false;

    const loadInteractions = async () => {
      try {
        const [likesResult, savedResult] = await Promise.all([
          supabase
            .from('post_likes')
            .select('post_id, user_id'),

          supabase
            .from('saved_posts')
            .select('post_id')
            .eq('user_id', currentUser.id)
        ]);

        if (likesResult.error) throw likesResult.error;
        if (savedResult.error) throw savedResult.error;

        if (cancelled) return;

        const likes = likesResult.data || [];
        const saved = savedResult.data || [];

        console.log('CURRENT USER ID:', currentUser.id);
        console.log('LOADED LIKES:', likes);
        console.log('LOADED SAVED POSTS:', saved);

        // LOAD POSTS LIKED BY CURRENT USER
        setLikedPostIds(
          likes
            .filter((like) => like.user_id === currentUser.id)
            .map((like) => like.post_id)
        );

        // LOAD SAVED POSTS
        setSavedPostIds(
          saved.map((item) => item.post_id)
        );

        // CALCULATE TOTAL LIKES FOR EACH POST
        const likeCountsMap = {};

        likes.forEach((like) => {
          likeCountsMap[like.post_id] =
            (likeCountsMap[like.post_id] || 0) + 1;
        });

        setLikeCounts(likeCountsMap);

      } catch (error) {
        console.error('LIDA INTERACTIONS LOAD ERROR:', error);
      }
    };

    loadInteractions();

    return () => {
      cancelled = true;
    };
  }, [supabase, currentUser?.id]);

  // APPLY LIKE COUNTS WHENEVER POSTS OR LIKE DATA CHANGES
  useEffect(() => {
    setPosts((prev) => {
      let changed = false;

      const updatedPosts = prev.map((post) => {
        const count = likeCounts[post.id] || 0;

        if (post.likes_count === count) {
          return post;
        }

        changed = true;

        return {
          ...post,
          likes_count: count
        };
      });

      return changed ? updatedPosts : prev;
    });
  }, [posts, likeCounts, setPosts]);

  // VOICE-TO-TEXT HELPERS
  const appendToComposer = (spoken) => {
    setComposerText((prev) =>
      prev ? `${prev} ${spoken}` : spoken
    );
  };

  const setCommentInput = (postId, value) => {
    setCommentInputs((prev) => ({
      ...prev,
      [postId]: value
    }));
  };

  const appendToComment = (postId, spoken) => {
    setCommentInputs((prev) => ({
      ...prev,
      [postId]: prev[postId]
        ? `${prev[postId]} ${spoken}`
        : spoken
    }));
  };

  // SELECT IMAGE OR VIDEO
  const handlePostMediaSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (
      !file.type.startsWith('image/') &&
      !file.type.startsWith('video/')
    ) {
      triggerToast('Please select an image or video.');
      e.target.value = '';
      return;
    }

    const isVideo = file.type.startsWith('video/');

    if (composerMedia?.url) {
      URL.revokeObjectURL(composerMedia.url);
    }

    setComposerMedia({
      file,
      url: URL.createObjectURL(file),
      type: isVideo ? 'video' : 'image',
      name: file.name
    });

    e.target.value = '';
  };

  // PUBLISH POST
  const handlePublishPost = async (e) => {
    e?.preventDefault();

    if (!currentUser) {
      triggerToast('Please log in before publishing.');
      return;
    }

    if (!composerText.trim() && !composerMedia) {
      triggerToast('Write something or upload a photo/video first.');
      return;
    }

    if (isPosting) return;

    setIsPosting(true);

    try {
      let finalMediaUrl = null;
      const finalMediaType = composerMedia?.type || null;

      // UPLOAD MEDIA TO SUPABASE STORAGE
      if (supabase && composerMedia?.file) {
        const file = composerMedia.file;
        const extension = file.name.split('.').pop();

        const filePath =
          `posts/${currentUser.id}-${Date.now()}.${extension}`;

        const { data, error } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(filePath, file, {
            contentType: file.type,
            upsert: false
          });

        if (error) throw error;

        const { data: publicData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(data.path);

        finalMediaUrl = publicData?.publicUrl;

        if (!finalMediaUrl) {
          throw new Error('Could not get the uploaded media URL.');
        }

      } else if (composerMedia) {
        finalMediaUrl = composerMedia.url;
      }

      const newPost = {
        id: `post-${Date.now()}`,
        user_id: currentUser.id,
        author_name: currentUser.full_name,
        author_username: currentUser.username,
        author_avatar: currentUser.avatar_url,
        community: 'Everyday Nigeria',
        original_language: composerLang,
        content:
          composerText.trim() ||
          (finalMediaType === 'video'
            ? 'Uploaded a video'
            : 'Uploaded a photo'),
        media_url: finalMediaUrl,
        media_type: finalMediaType,
        location_tag: currentUser.show_location
          ? currentUser.location
          : null,
        likes_count: 0,
        comments_count: 0,
        shares_count: 0,
        created_at: new Date().toISOString(),
        comments: []
      };

      if (supabase) {
        const { data: inserted, error } = await supabase
          .from('posts')
          .insert({
            user_id: newPost.user_id,
            author_name: newPost.author_name,
            author_username: newPost.author_username,
            author_avatar: newPost.author_avatar,
            community: newPost.community,
            original_language: newPost.original_language,
            content: newPost.content,
            media_url: newPost.media_url,
            media_type: newPost.media_type,
            location_tag: newPost.location_tag
          })
          .select()
          .single();

        if (error) throw error;

        if (inserted) {
          Object.assign(newPost, inserted);
        }
      } else {
        updateLocalCollection(
          STORAGE_KEYS.posts,
          (prev) => [newPost, ...prev]
        );
      }

      setPosts((prev) => [newPost, ...prev]);

      setComposerText('');

      if (composerMedia?.url) {
        URL.revokeObjectURL(composerMedia.url);
      }

      setComposerMedia(null);

      triggerToast('Post published successfully!');

    } catch (error) {
      console.error('LIDA POST ERROR:', error);

      triggerToast(
        error.message || 'Could not publish your post.'
      );

    } finally {
      setIsPosting(false);
    }
  };

  // LIKE OR UNLIKE A POST
  const handleToggleLike = async (post) => {
    if (!currentUser || !supabase) {
      triggerToast('Please log in to like posts.');
      return;
    }

    const liked = likedPostIds.includes(post.id);

    const previousCount =
      likeCounts[post.id] ?? post.likes_count ?? 0;

    const updatedCount = Math.max(
      0,
      previousCount + (liked ? -1 : 1)
    );

    // UPDATE LIKED POSTS IMMEDIATELY
    setLikedPostIds((prev) =>
      liked
        ? prev.filter((id) => id !== post.id)
        : [...prev, post.id]
    );

    // UPDATE TOTAL LIKE COUNTS
    setLikeCounts((prev) => ({
      ...prev,
      [post.id]: updatedCount
    }));

    // UPDATE SCREEN IMMEDIATELY
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              likes_count: updatedCount
            }
          : p
      )
    );

    try {
      let result;

      if (liked) {
        result = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', currentUser.id);
      } else {
        result = await supabase
          .from('post_likes')
          .insert({
            post_id: post.id,
            user_id: currentUser.id
          });
      }

      if (result.error) throw result.error;

    } catch (error) {
      console.error('LIDA LIKE ERROR:', error);

      // RESTORE PREVIOUS LIKE STATE
      setLikedPostIds((prev) =>
        liked
          ? [...prev, post.id]
          : prev.filter((id) => id !== post.id)
      );

      // RESTORE PREVIOUS LIKE COUNT
      setLikeCounts((prev) => ({
        ...prev,
        [post.id]: previousCount
      }));

      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
                ...p,
                likes_count: previousCount
              }
            : p
        )
      );

      triggerToast('Could not update like. Please try again.');
    }
  };

  // SAVE OR UNSAVE A POST
  const handleToggleSave = async (postId) => {
    if (!currentUser || !supabase) {
      triggerToast('Please log in to save posts.');
      return;
    }

    const saved = savedPostIds.includes(postId);

    // UPDATE SCREEN IMMEDIATELY
    setSavedPostIds((prev) =>
      saved
        ? prev.filter((id) => id !== postId)
        : [...prev, postId]
    );

    try {
      let result;

      if (saved) {
        result = await supabase
          .from('saved_posts')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', currentUser.id);
      } else {
        result = await supabase
          .from('saved_posts')
          .insert({
            post_id: postId,
            user_id: currentUser.id
          });
      }

      if (result.error) throw result.error;

      triggerToast(
        saved ? 'Post removed from saved posts' : 'Post saved!'
      );

    } catch (error) {
      console.error('LIDA SAVE ERROR:', error);

      // RESTORE PREVIOUS STATE
      setSavedPostIds((prev) =>
        saved
          ? [...prev, postId]
          : prev.filter((id) => id !== postId)
      );

      triggerToast('Could not save post. Please try again.');
    }
  };

  // ADD COMMENT
  const handleAddComment = async (
    postId,
    overrideText = null,
    voiceNoteUrl = null
  ) => {
    if (!currentUser) return;

    const text = (
      overrideText !== null
        ? overrideText
        : commentInputs[postId] || ''
    ).trim();

    if (!text && !voiceNoteUrl) return;

    const newComment = {
      id: `c-${Date.now()}`,
      post_id: postId,
      user_id: currentUser.id,
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      original_language: preferredLanguage,
      content: text || '🎤 Voice note',
      voice_note_url: voiceNoteUrl,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          user_id: currentUser.id,
          author_name: newComment.author_name,
          author_avatar: newComment.author_avatar,
          original_language: newComment.original_language,
          content: newComment.content,
          voice_note_url: voiceNoteUrl
        })
        .select()
        .single();

      if (error) {
        console.error('LIDA COMMENT ERROR:', error);
        triggerToast('Could not add comment.');
        return;
      }

      if (data) Object.assign(newComment, data);
    }

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments_count: (p.comments_count || 0) + 1,
              comments: [...(p.comments || []), newComment]
            }
          : p
      )
    );

    if (overrideText === null) {
      setCommentInput(postId, '');
    }
  };

  // FILTER POSTS
  const visiblePosts = useMemo(() => {
    if (!currentUser) return [];

    const blocked = currentUser.blocked_users || [];

    let list = posts.filter(
      (p) => !blocked.includes(p.user_id)
    );

    if (activeNav === 'saved') {
      list = list.filter(
        (p) => savedPostIds.includes(p.id)
      );

    } else if (activeNav === 'profile') {
      list = list.filter(
        (p) => p.user_id === currentUser.id
      );

    } else if (activeNav === 'explore') {
      list = list.filter(
        (p) => p.media_type === 'video'
      );

    } else if (feedTab === 'friends') {
      const friendIds = (myFriends || []).map(
        (friend) => friend.id
      );

      list = list.filter(
        (p) =>
          friendIds.includes(p.user_id) ||
          p.user_id === currentUser.id
      );
    }

    const query = (searchQuery || '').trim().toLowerCase();

    if (query) {
      list = list.filter((p) =>
        (p.content || '').toLowerCase().includes(query) ||
        (p.author_name || '').toLowerCase().includes(query) ||
        (p.original_language || '').toLowerCase().includes(query)
      );
    }

    return list;

  }, [
    posts,
    currentUser,
    activeNav,
    savedPostIds,
    feedTab,
    myFriends,
    searchQuery
  ]);

  return {
    composerText,
    setComposerText,
    appendToComposer,
    composerMedia,
    setComposerMedia,
    isPosting,
    handlePostMediaSelect,
    handlePublishPost,
    likedPostIds,
    savedPostIds,
    handleToggleLike,
    handleToggleSave,
    openCommentsPostId,
    setOpenCommentsPostId,
    commentInputs,
    setCommentInput,
    appendToComment,
    handleAddComment,
    visiblePosts
  };
}
