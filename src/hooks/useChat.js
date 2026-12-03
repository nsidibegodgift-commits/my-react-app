
import { useState, useMemo, useRef, useEffect } from 'react';
import { STORAGE_KEYS, STORAGE_BUCKET } from '../config/constants.js';
import { updateLocalCollection } from '../utils/storage.js';

export function useChat({
  supabase,
  currentUser,
  messages,
  setMessages,
  setGroups,
  preferredLanguage,
  triggerToast
}) {
  // ------------------------------------------
  // STATE
  // ------------------------------------------

  const [activeChatTarget, setActiveChatTarget] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [replyingToMessage, setReplyingToMessage] = useState(null);

  // 0 = off, 30 = 30 seconds, 3600 = 1 hour
  const [disappearingTimer, setDisappearingTimer] = useState(0);

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTypingIndicator, setIsTypingIndicator] = useState(false);
  const [messageSearchQuery, setMessageSearchQuery] = useState('');

  const [createGroupModalOpen, setCreateGroupModalOpen] = useState(false);

  const [newGroupForm, setNewGroupForm] = useState({
    name: '',
    description: '',
    selectedMemberIds: []
  });

  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  // ------------------------------------------
  // OPEN DIRECT CHAT
  // ------------------------------------------

  const openDirectChat = (person) => {
    if (!person?.id || !currentUser) return;

    if (person.id === currentUser.id) {
      triggerToast('You cannot open a chat with yourself.');
      return;
    }

    setActiveChatTarget({
      type: 'dm',
      id: person.id,
      name: person.full_name,
      avatar: person.avatar_url,
      lang: person.preferred_language
    });
  };

  // ------------------------------------------
  // OPEN GROUP CHAT
  // ------------------------------------------

  const openGroupChat = (group) => {
    if (!group?.id) return;

    setActiveChatTarget({
      type: 'group',
      id: group.id,
      name: group.name,
      avatar: null,
      lang: preferredLanguage
    });
  };

  // ------------------------------------------
  // CHAT INPUT
  // ------------------------------------------

  const appendToChatInput = (spoken) => {
    if (!spoken) return;

    setChatInput((previous) =>
      previous ? `${previous} ${spoken}` : spoken
    );
  };

  const handleChatInputChange = (value) => {
    setChatInput(value);
    setIsTypingIndicator(Boolean(value.trim()));

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTypingIndicator(false);
    }, 1500);
  };

  // ------------------------------------------
  // SEND MESSAGE
  // ------------------------------------------

  const handleSendChatMessage = async ({
    text = '',
    mediaUrl = null,
    mediaType = null,
    voiceNoteUrl = null
  } = {}) => {
    if (!currentUser) {
      triggerToast('Please log in to send messages.');
      return false;
    }

    if (!activeChatTarget) {
      triggerToast('Open a conversation first.');
      return false;
    }

    const trimmedText = text.trim();

    if (!trimmedText && !mediaUrl && !voiceNoteUrl) {
      return false;
    }

    if (
      activeChatTarget.type === 'dm' &&
      activeChatTarget.id === currentUser.id
    ) {
      triggerToast('You cannot send a message to yourself.');
      return false;
    }

    const expiresAt =
      disappearingTimer > 0
        ? new Date(
            Date.now() + disappearingTimer * 1000
          ).toISOString()
        : null;

    const messageContent =
      trimmedText ||
      (voiceNoteUrl ? '🎤 Voice Note' : '📎 Attachment');

    const messageData = {
      sender_id: currentUser.id,

      recipient_id:
        activeChatTarget.type === 'dm'
          ? activeChatTarget.id
          : 'group',

      group_id:
        activeChatTarget.type === 'group'
          ? activeChatTarget.id
          : null,

      sender_name: currentUser.full_name,
      original_language: preferredLanguage || 'English',
      content: messageContent,
      media_url: mediaUrl,
      media_type: mediaType,
      voice_note_url: voiceNoteUrl,

      reply_to_text: replyingToMessage
        ? replyingToMessage.content
        : null,

      expires_at: expiresAt
    };

    try {
      let savedMessage;

      if (supabase) {
        const { data, error } = await supabase
          .from('messages')
          .insert(messageData)
          .select()
          .single();

        if (error) throw error;

        if (!data) {
          throw new Error('The message was not saved.');
        }

        savedMessage = data;
      } else {
        savedMessage = {
          ...messageData,
          id: `msg-${Date.now()}`,
          reaction: null,
          is_read: false,
          created_at: new Date().toISOString()
        };

        updateLocalCollection(
          STORAGE_KEYS.messages,
          (previous) => [...previous, savedMessage]
        );
      }

      setMessages((previous) => [
        ...previous,
        savedMessage
      ]);

      setChatInput('');
      setReplyingToMessage(null);
      setIsTypingIndicator(false);

      return true;
    } catch (error) {
      console.error('Send message error:', error);

      triggerToast(
        error.message || 'Could not send your message.'
      );

      return false;
    }
  };

  // ------------------------------------------
  // CHAT FILE UPLOAD
  // ------------------------------------------

  const handleChatFileUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // Clear the input so the same file can be selected again.
    event.target.value = '';

    if (!currentUser || !activeChatTarget) {
      triggerToast('Open a conversation before attaching a file.');
      return;
    }

    if (!supabase) {
      triggerToast(
        'File uploads require a connected Supabase storage bucket.'
      );
      return;
    }

    const fileType = file.type.startsWith('video/')
      ? 'video'
      : file.type.startsWith('image/')
        ? 'image'
        : 'file';

    // Create a safe filename for Supabase Storage.
    const safeFileName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, '_');

    const uniqueFileName =
      `${Date.now()}-${safeFileName}`;

    const filePath =
      `chat/${currentUser.id}/${uniqueFileName}`;

    try {
      const { error: uploadError } = await supabase
        .storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, {
          upsert: false,
          contentType: file.type || 'application/octet-stream'
        });

      if (uploadError) throw uploadError;

      const { data } = supabase
        .storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

      if (!data?.publicUrl) {
        throw new Error('Could not create the file URL.');
      }

      const sent = await handleSendChatMessage({
        text: file.name,
        mediaUrl: data.publicUrl,
        mediaType: fileType
      });

      // Remove the uploaded file if the message itself failed.
      if (!sent) {
        await supabase
          .storage
          .from(STORAGE_BUCKET)
          .remove([filePath]);
      }
    } catch (error) {
      console.error('Chat file upload error:', error);

      triggerToast(
        error.message || 'File upload failed. Please try again.'
      );
    }
  };

  // ------------------------------------------
  // GROUP MEMBER SELECTION
  // ------------------------------------------

  const toggleGroupMember = (friendId, checked) => {
    setNewGroupForm((previous) => {
      const selected = previous.selectedMemberIds;

      return {
        ...previous,
        selectedMemberIds: checked
          ? Array.from(new Set([...selected, friendId]))
          : selected.filter((id) => id !== friendId)
      };
    });
  };

  // ------------------------------------------
  // CREATE GROUP
  // ------------------------------------------

  const handleCreateGroup = async (event) => {
    event.preventDefault();

    if (!currentUser) {
      triggerToast('Please log in to create a group.');
      return false;
    }

    const groupName = newGroupForm.name.trim();

    if (!groupName) {
      triggerToast('Please enter a group name.');
      return false;
    }

    const members = Array.from(
      new Set([
        currentUser.id,
        ...newGroupForm.selectedMemberIds
      ])
    );

    const groupData = {
      name: groupName,
      description:
        newGroupForm.description.trim() || 'LIDA Group Chat',
      created_by: currentUser.id,
      members
    };

    try {
      let savedGroup;

      if (supabase) {
        const { data, error } = await supabase
          .from('groups')
          .insert(groupData)
          .select()
          .single();

        if (error) throw error;

        if (!data) {
          throw new Error('The group was not created.');
        }

        savedGroup = data;
      } else {
        savedGroup = {
          ...groupData,
          id: `grp-${Date.now()}`,
          created_at: new Date().toISOString()
        };

        updateLocalCollection(
          STORAGE_KEYS.groups,
          (previous) => [savedGroup, ...previous]
        );
      }

      setGroups((previous) => [
        savedGroup,
        ...previous.filter(
          (group) => group.id !== savedGroup.id
        )
      ]);

      setCreateGroupModalOpen(false);

      setNewGroupForm({
        name: '',
        description: '',
        selectedMemberIds: []
      });

      openGroupChat(savedGroup);

      triggerToast(`Group "${savedGroup.name}" created!`);

      return true;
    } catch (error) {
      console.error('Create group error:', error);

      triggerToast(
        error.message || 'Could not create the group.'
      );

      return false;
    }
  };

  // ------------------------------------------
  // ACTIVE CHAT MESSAGES
  // ------------------------------------------

  const activeThreadMessages = useMemo(() => {
    if (!activeChatTarget || !currentUser) return [];

    const now = Date.now();
    const search = messageSearchQuery.trim().toLowerCase();

    return messages
      .filter((message) => {
        // Hide messages whose expiry time has passed.
        if (
          message.expires_at &&
          new Date(message.expires_at).getTime() <= now
        ) {
          return false;
        }

        if (activeChatTarget.type === 'group') {
          return message.group_id === activeChatTarget.id;
        }

        return (
          !message.group_id &&
          (
            (
              message.sender_id === currentUser.id &&
              message.recipient_id === activeChatTarget.id
            ) ||
            (
              message.sender_id === activeChatTarget.id &&
              message.recipient_id === currentUser.id
            )
          )
        );
      })
      .filter((message) => {
        if (!search) return true;

        return (message.content || '')
          .toLowerCase()
          .includes(search);
      });
  }, [
    messages,
    activeChatTarget,
    currentUser,
    messageSearchQuery
  ]);

  // ------------------------------------------
  // RETURN
  // ------------------------------------------

  return {
    activeChatTarget,
    openDirectChat,
    openGroupChat,

    chatInput,
    handleChatInputChange,
    appendToChatInput,
    setChatInput,

    replyingToMessage,
    setReplyingToMessage,

    disappearingTimer,
    setDisappearingTimer,

    showEmojiPicker,
    setShowEmojiPicker,

    isTypingIndicator,

    messageSearchQuery,
    setMessageSearchQuery,

    createGroupModalOpen,
    setCreateGroupModalOpen,

    newGroupForm,
    setNewGroupForm,
    toggleGroupMember,

    handleSendChatMessage,
    handleChatFileUpload,
    handleCreateGroup,

    activeThreadMessages
  };
}
