
import { useMemo } from 'react';
import { STORAGE_KEYS } from '../config/constants.js';
import { updateLocalCollection } from '../utils/storage.js';

export function useFriends({
  supabase,
  currentUser,
  allProfiles,
  friendships,
  setFriendships,
  triggerToast
}) {

  // ------------------------------------------
  // FRIENDSHIP STATUS
  // ------------------------------------------

  const getFriendshipStatus = (otherUserId) => {
    if (!currentUser || !otherUserId) return 'none';

    const relationship = friendships.find(
      (friendship) =>
        (
          friendship.requester_id === currentUser.id &&
          friendship.receiver_id === otherUserId
        ) ||
        (
          friendship.receiver_id === currentUser.id &&
          friendship.requester_id === otherUserId
        )
    );

    if (!relationship) return 'none';

    if (relationship.status === 'accepted') {
      return 'friends';
    }

    if (relationship.requester_id === currentUser.id) {
      return 'sent';
    }

    return 'incoming';
  };

  // ------------------------------------------
  // SEND FRIEND REQUEST
  // ------------------------------------------

  const handleSendFriendRequest = async (targetUser) => {
    if (!currentUser) {
      triggerToast('Please log in to send friend requests.');
      return false;
    }

    if (!targetUser?.id) {
      triggerToast('This user could not be found.');
      return false;
    }

    if (targetUser.id === currentUser.id) {
      triggerToast('You cannot send a friend request to yourself.');
      return false;
    }

    if (getFriendshipStatus(targetUser.id) !== 'none') {
      triggerToast('A friendship or request already exists.');
      return false;
    }

    const newRequest = {
      requester_id: currentUser.id,
      receiver_id: targetUser.id,
      status: 'pending'
    };

    try {
      let savedRequest;

      if (supabase) {
        const { data, error } = await supabase
          .from('friendships')
          .insert(newRequest)
          .select()
          .single();

        if (error) throw error;

        savedRequest = data;
      } else {
        savedRequest = {
          ...newRequest,
          id: `fr-${Date.now()}`,
          created_at: new Date().toISOString()
        };

        updateLocalCollection(
          STORAGE_KEYS.friendships,
          (previous) => [...previous, savedRequest]
        );
      }

      setFriendships((previous) => {
        const alreadyExists = previous.some(
          (friendship) => friendship.id === savedRequest.id
        );

        return alreadyExists
          ? previous
          : [...previous, savedRequest];
      });

      triggerToast(
        `Friend request sent to ${targetUser.full_name}!`
      );

      return true;
    } catch (error) {
      console.error('Send friend request error:', error);

      triggerToast(
        error.message || 'Could not send friend request.'
      );

      return false;
    }
  };

  // ------------------------------------------
  // ACCEPT FRIEND REQUEST
  // ------------------------------------------

  const handleAcceptFriendRequest = async (
    requesterId,
    requesterName
  ) => {
    if (!currentUser) {
      triggerToast('Please log in to accept friend requests.');
      return false;
    }

    const request = friendships.find(
      (friendship) =>
        friendship.requester_id === requesterId &&
        friendship.receiver_id === currentUser.id &&
        friendship.status === 'pending'
    );

    if (!request) {
      triggerToast('This friend request is no longer available.');
      return false;
    }

    try {
      let updatedRequest;

      if (supabase) {
        const { data, error } = await supabase
          .from('friendships')
          .update({ status: 'accepted' })
          .eq('id', request.id)
          .eq('receiver_id', currentUser.id)
          .eq('status', 'pending')
          .select()
          .single();

        if (error) throw error;

        if (!data) {
          throw new Error('The friend request could not be updated.');
        }

        updatedRequest = data;
      } else {
        updatedRequest = {
          ...request,
          status: 'accepted'
        };

        updateLocalCollection(
          STORAGE_KEYS.friendships,
          (previous) =>
            previous.map((friendship) =>
              friendship.id === request.id
                ? updatedRequest
                : friendship
            )
        );
      }

      setFriendships((previous) =>
        previous.map((friendship) =>
          friendship.id === request.id
            ? updatedRequest
            : friendship
        )
      );

      triggerToast(
        `You and ${requesterName || 'this user'} are now friends and can chat!`
      );

      return true;
    } catch (error) {
      console.error('Accept friend request error:', error);

      triggerToast(
        error.message || 'Could not accept friend request.'
      );

      return false;
    }
  };

  // ------------------------------------------
  // MY FRIENDS
  // ------------------------------------------

  const myFriends = useMemo(() => {
    if (!currentUser) return [];

    const friendIds = friendships
      .filter(
        (friendship) =>
          friendship.status === 'accepted' &&
          (
            friendship.requester_id === currentUser.id ||
            friendship.receiver_id === currentUser.id
          )
      )
      .map((friendship) =>
        friendship.requester_id === currentUser.id
          ? friendship.receiver_id
          : friendship.requester_id
      );

    return allProfiles.filter((profile) =>
      friendIds.includes(profile.id)
    );
  }, [friendships, allProfiles, currentUser]);

  // ------------------------------------------
  // INCOMING REQUESTS
  // ------------------------------------------

  const incomingRequests = useMemo(() => {
    if (!currentUser) return [];

    const requesterIds = friendships
      .filter(
        (friendship) =>
          friendship.status === 'pending' &&
          friendship.receiver_id === currentUser.id
      )
      .map((friendship) => friendship.requester_id);

    return allProfiles.filter((profile) =>
      requesterIds.includes(profile.id)
    );
  }, [friendships, allProfiles, currentUser]);

  // ------------------------------------------
  // DISCOVER PEOPLE
  // ------------------------------------------

  const discoverPeople = useMemo(() => {
    if (!currentUser) return [];

    const blockedUsers = currentUser.blocked_users || [];

    return allProfiles.filter(
      (profile) =>
        profile.id !== currentUser.id &&
        !blockedUsers.includes(profile.id)
    );
  }, [allProfiles, currentUser]);

  // ------------------------------------------
  // RETURN
  // ------------------------------------------

  return {
    getFriendshipStatus,
    handleSendFriendRequest,
    handleAcceptFriendRequest,
    myFriends,
    incomingRequests,
    discoverPeople
  };
}
