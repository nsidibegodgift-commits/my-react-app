
import { useState } from 'react';
import { STORAGE_KEYS } from '../config/constants.js';
import { updateLocalCollection } from '../utils/storage.js';

export function useProfileActions({
  supabase,
  currentUser,
  setCurrentUser,
  posts,
  myFriends,
  triggerToast
}) {
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [selectedProfileModal, setSelectedProfileModal] = useState(null);

  const [profileForm, setProfileForm] = useState({
    first_name: '',
    middle_name: '',
    surname: '',
    username: '',
    status_text: '',
    bio: '',
    location: '',
    preferred_language: 'English',
    show_location: true,
    two_factor_enabled: false
  });

  // ------------------------------------------
  // OPEN EDIT PROFILE
  // ------------------------------------------

  const openEditProfile = () => {
    if (!currentUser) {
      triggerToast('Please log in to edit your profile.');
      return;
    }

    setProfileForm({
      first_name: currentUser.first_name || '',
      middle_name: currentUser.middle_name || '',
      surname: currentUser.surname || '',
      username: currentUser.username || '',
      status_text: currentUser.status_text || '',
      bio: currentUser.bio || '',
      location: currentUser.location || '',
      preferred_language:
        currentUser.preferred_language || 'English',
      show_location: currentUser.show_location ?? true,
      two_factor_enabled:
        currentUser.two_factor_enabled ?? false
    });

    setEditProfileOpen(true);
  };

  // ------------------------------------------
  // CLOSE EDIT PROFILE
  // ------------------------------------------

  const closeEditProfile = () => {
    setEditProfileOpen(false);
  };

  // ------------------------------------------
  // SAVE PROFILE
  // ------------------------------------------

  const saveProfile = async () => {
    if (!currentUser) {
      triggerToast('Please log in before saving your profile.');
      return false;
    }

    try {
      const firstName = profileForm.first_name.trim();
      const middleName = profileForm.middle_name.trim();
      const surname = profileForm.surname.trim();

      if (!firstName || !surname) {
        triggerToast('First name and surname are required.');
        return false;
      }

      const fullName = [
        firstName,
        middleName,
        surname
      ].filter(Boolean).join(' ');

      const updated = {
        ...currentUser,
        ...profileForm,
        first_name: firstName,
        middle_name: middleName,
        surname,
        full_name: fullName
      };

      if (supabase) {
        const { data, error } = await supabase
          .from('profiles')
          .update({
            first_name: updated.first_name,
            middle_name: updated.middle_name,
            surname: updated.surname,
            full_name: updated.full_name,
            username: updated.username,
            status_text: updated.status_text,
            bio: updated.bio,
            location: updated.location,
            preferred_language: updated.preferred_language,
            show_location: updated.show_location
          })
          .eq('id', currentUser.id)
          .select()
          .single();

        if (error) throw error;

        if (!data) {
          throw new Error('Your profile was not found.');
        }

        setCurrentUser(data);
      } else {
        updateLocalCollection(
          STORAGE_KEYS.profiles,
          (previous) =>
            previous.map((user) =>
              user.id === currentUser.id ? updated : user
            )
        );

        setCurrentUser(updated);
      }

      setEditProfileOpen(false);
      triggerToast('Your profile has been updated successfully.');

      return true;
    } catch (error) {
      console.error('Profile update error:', error);
      triggerToast(error.message || 'Could not update your profile.');
      return false;
    }
  };

  // ------------------------------------------
  // TWO-FACTOR AUTHENTICATION
  // ------------------------------------------

  const toggleTwoFactor = () => {
    triggerToast(
      'Two-factor authentication is not connected yet. This setting does not activate account protection.'
    );
  };

  // ------------------------------------------
  // BLOCK USER
  // ------------------------------------------

  const blockUser = async (person) => {
    if (!currentUser || !person?.id) {
      triggerToast('Unable to block this user.');
      return false;
    }

    if (person.id === currentUser.id) {
      triggerToast('You cannot block your own account.');
      return false;
    }

    const existingBlockedUsers = currentUser.blocked_users || [];

    if (existingBlockedUsers.includes(person.id)) {
      triggerToast('This user is already blocked.');
      return false;
    }

    const updatedBlockedUsers = [
      ...existingBlockedUsers,
      person.id
    ];

    try {
      if (supabase) {
        const { error } = await supabase
          .from('profiles')
          .update({
            blocked_users: updatedBlockedUsers
          })
          .eq('id', currentUser.id);

        if (error) throw error;
      } else {
        updateLocalCollection(
          STORAGE_KEYS.profiles,
          (previous) =>
            previous.map((user) =>
              user.id === currentUser.id
                ? {
                    ...user,
                    blocked_users: updatedBlockedUsers
                  }
                : user
            )
        );
      }

      setCurrentUser({
        ...currentUser,
        blocked_users: updatedBlockedUsers
      });

      triggerToast(`You have blocked ${person.full_name}.`);

      return true;
    } catch (error) {
      console.error('Block user error:', error);
      triggerToast(error.message || 'Could not block this user.');
      return false;
    }
  };

  // ------------------------------------------
  // EXPORT BACKUP
  // ------------------------------------------

  const exportBackup = () => {
    if (!currentUser) {
      triggerToast('Please log in to export your backup.');
      return;
    }

    try {
      const backup = {
        exported_at: new Date().toISOString(),
        profile: currentUser,
        posts: (posts || []).filter(
          (post) => post.user_id === currentUser.id
        ),
        friends: myFriends || []
      };

      const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `lida-backup-${currentUser.username || 'account'}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      triggerToast('Your backup has been downloaded.');
    } catch (error) {
      console.error('Backup export error:', error);
      triggerToast('Could not export your backup.');
    }
  };

  // ------------------------------------------
  // DELETE ACCOUNT
  // ------------------------------------------

  const deleteAccount = async () => {
    if (!currentUser) {
      triggerToast('No logged-in account was found.');
      return false;
    }

    if (supabase) {
      // Deleting a profile row does not delete the
      // Supabase Auth account. A secure server-side
      // function is required for complete deletion.

      triggerToast(
        'Complete account deletion is not configured yet. Your account has not been deleted.'
      );

      return false;
    }

    try {
      updateLocalCollection(
        STORAGE_KEYS.profiles,
        (previous) =>
          previous.filter((user) => user.id !== currentUser.id)
      );

      setCurrentUser(null);
      setEditProfileOpen(false);
      setSelectedProfileModal(null);

      triggerToast('Your local preview account has been deleted.');

      return true;
    } catch (error) {
      console.error('Account deletion error:', error);
      triggerToast('Could not delete your account.');
      return false;
    }
  };

  // ------------------------------------------
  // RETURN
  // ------------------------------------------

  return {
    editProfileOpen,
    profileForm,
    setProfileForm,

    openEditProfile,
    closeEditProfile,
    saveProfile,

    selectedProfileModal,
    setSelectedProfileModal,

    toggleTwoFactor,
    blockUser,
    exportBackup,
    deleteAccount
  };
}
