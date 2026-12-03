
import {
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';

import {
  STORAGE_KEYS,
  SYNC_INTERVAL_MS
} from '../config/constants.js';

import { readJSON } from '../utils/storage.js';

export function useAppData({ supabase, currentUser }) {
  const [allProfiles, setAllProfiles] = useState([]);
  const [friendships, setFriendships] = useState([]);
  const [posts, setPosts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);
  const [syncError, setSyncError] = useState('');

  const syncingRef = useRef(false);
  const requestIdRef = useRef(0);

  const userId = currentUser?.id;

  // LOCAL DATA
  const loadLocalData = useCallback(() => {
    setAllProfiles(readJSON(STORAGE_KEYS.profiles, []));
    setFriendships(readJSON(STORAGE_KEYS.friendships, []));
    setPosts(readJSON(STORAGE_KEYS.posts, []));
    setGroups(readJSON(STORAGE_KEYS.groups, []));
    setMessages(readJSON(STORAGE_KEYS.messages, []));
  }, []);

  // LOAD SUPABASE DATA
  const syncAllData = useCallback(async () => {
    if (!userId) return;

    if (!supabase) {
      loadLocalData();
      return;
    }

    if (syncingRef.current) return;

    syncingRef.current = true;
    setLoading(true);
    setSyncError('');

    const requestId = ++requestIdRef.current;

    try {
      // 1. LOAD PROFILES
      const profilesResult = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          username,
          bio,
          location,
          preferred_language,
          avatar_url,
          show_location,
          followers_count,
          following_count,
          first_name,
          middle_name,
          surname,
          status_text
        `);

      if (profilesResult.error) {
        throw profilesResult.error;
      }

      // 2. LOAD FRIENDSHIPS
      const friendshipsResult = await supabase
        .from('friendships')
        .select('*')
        .or(
          `requester_id.eq.${userId},receiver_id.eq.${userId}`
        );

      if (friendshipsResult.error) {
        throw friendshipsResult.error;
      }

      // 3. LOAD POSTS
      const postsResult = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (postsResult.error) {
        throw postsResult.error;
      }

      const postRows = postsResult.data || [];
      const postIds = postRows.map((post) => post.id);

      // 4. LOAD COMMENTS
      let commentRows = [];

      if (postIds.length > 0) {
        const commentsResult = await supabase
          .from('comments')
          .select('*')
          .in('post_id', postIds)
          .order('created_at', { ascending: true });

        if (commentsResult.error) {
          throw commentsResult.error;
        }

        commentRows = commentsResult.data || [];
      }

      // 5. GROUPS NOT YET CONNECTED TO SUPABASE
      const groupRows = [];

      // 6. LOAD DIRECT MESSAGES
      const directMessagesResult = await supabase
        .from('messages')
        .select('*')
        .or(
          `sender_id.eq.${userId},recipient_id.eq.${userId}`
        )
        .order('created_at', { ascending: true })
        .limit(500);

      if (directMessagesResult.error) {
        throw directMessagesResult.error;
      }

      // 7. NO GROUP MESSAGES YET
      const groupMessageRows = [];

      // PREVENT OUTDATED REQUESTS
      if (requestId !== requestIdRef.current) return;

      // 8. ATTACH COMMENTS AND CALCULATE COUNTS
      const postsWithComments = postRows.map((post) => {
        const postComments = commentRows.filter(
          (comment) => comment.post_id === post.id
        );

        return {
          ...post,
          comments: postComments,
          comments_count: postComments.length
        };
      });

      // 9. MERGE DIRECT MESSAGES
      const messageMap = new Map();

      [
        ...(directMessagesResult.data || []),
        ...groupMessageRows
      ].forEach((message) => {
        messageMap.set(message.id, message);
      });

      const allMessages = Array.from(messageMap.values()).sort(
        (a, b) =>
          new Date(a.created_at) - new Date(b.created_at)
      );

      // 10. UPDATE REACT STATE
      setAllProfiles(profilesResult.data || []);
      setFriendships(friendshipsResult.data || []);
      setPosts(postsWithComments);
      setGroups(groupRows);
      setMessages(allMessages);

    } catch (error) {
      console.error('LIDA data synchronization error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });

      if (requestId === requestIdRef.current) {
        setSyncError(
          error.message || 'Could not synchronize LIDA data.'
        );
      }

    } finally {
      if (requestId === requestIdRef.current) {
        syncingRef.current = false;
        setLoading(false);
      }
    }
  }, [supabase, userId, loadLocalData]);

  // INITIAL LOAD AND AUTOMATIC REFRESH
  useEffect(() => {
    requestIdRef.current += 1;
    syncingRef.current = false;

    if (!userId) {
      setAllProfiles([]);
      setFriendships([]);
      setPosts([]);
      setGroups([]);
      setMessages([]);
      setSyncError('');
      setLoading(false);

      return;
    }

    if (!supabase) {
      loadLocalData();
      setLoading(false);
      return;
    }

    syncAllData();

    const interval = setInterval(
      syncAllData,
      SYNC_INTERVAL_MS
    );

    return () => {
      clearInterval(interval);
      requestIdRef.current += 1;
      syncingRef.current = false;
    };
  }, [userId, supabase, syncAllData, loadLocalData]);

  // RETURN DATA
  return {
    allProfiles,
    setAllProfiles,

    friendships,
    setFriendships,

    posts,
    setPosts,

    groups,
    setGroups,

    messages,
    setMessages,

    loading,
    syncError,
    syncAllData
  };
}
