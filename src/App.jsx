
import { useState } from 'react';
import './index.css';
import './App.css';

// hooks
import { useToast } from './hooks/useToast.js';
import { useTheme } from './hooks/useTheme.js';
import { useSupabase } from './hooks/useSupabase.js';
import { useAuth } from './hooks/useAuth.js';
import { useLanguageSettings } from './hooks/useLanguageSettings.js';
import { useAppData } from './hooks/useAppData.js';
import { useFriends } from './hooks/useFriends.js';
import { usePosts } from './hooks/usePosts.js';
import { useChat } from './hooks/useChat.js';
import { useCall } from './hooks/useCall.js';
import { useVoiceToText } from './hooks/useVoiceToText.js';
import { useVoiceNoteRecorder } from './hooks/useVoiceNoteRecorder.js';
import { useTextToSpeech } from './hooks/useTextToSpeech.js';
import { useProfileActions } from './hooks/useProfileActions.js';

// utils
import { getTextSizeClass } from './utils/format.js';

// components
import Toast from './Components/common/Toast.jsx';
import SupabaseConfigModal from './Components/modals/SupabaseConfigModal.jsx';
import AuthPage from './Components/auth/AuthPage.jsx';
import Header from './Components/layout/Header.jsx';
import Sidebar from './Components/layout/Sidebar.jsx';
import RightSidebar from './Components/layout/RightSidebar.jsx';
import MobileNav from './Components/layout/MobileNav.jsx';
import FeedHeader from './Components/feed/FeedHeader.jsx';
import PostComposer from './Components/feed/PostComposer.jsx';
import PostsFeed from './Components/feed/PostsFeed.jsx';
import ProfileView from './Components/profile/ProfileView.jsx';
import EditProfileModal from './Components/profile/EditProfileModal.jsx';
import UserProfileModal from './Components/profile/UserProfileModal.jsx';
import FriendsView from './Components/friends/FriendsView.jsx';
import SettingsView from './Components/settings/SettingsView.jsx';
import MessagesView from './Components/messages/MessagesView.jsx';
import CreateGroupModal from './Components/messages/CreateGroupModal.jsx';
import CallOverlay from './Components/messages/CallOverlay.jsx';

export default function App() {

  // ----- app-wide basics -----
  const { toastMessage, triggerToast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const { supabase, supabaseConfig, saveSupabaseSettings } = useSupabase();

  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);

  // ----- who is logged in -----
  const auth = useAuth({ supabase, triggerToast });
  const { currentUser, setCurrentUser } = auth;

  const lang = useLanguageSettings(currentUser);

  // ----- data from the database -----
  const data = useAppData({ supabase, currentUser });

  const friends = useFriends({
    supabase,
    currentUser,
    allProfiles: data.allProfiles,
    friendships: data.friendships,
    setFriendships: data.setFriendships,
    triggerToast
  });

  // ----- navigation -----
  const [activeNav, setActiveNav] = useState('home');
  const [feedTab, setFeedTab] = useState('for_you');
  const [searchQuery, setSearchQuery] = useState('');
  const [fontSizeScale, setFontSizeScale] = useState('normal');

  // ----- features -----
  const feed = usePosts({
    supabase,
    currentUser,
    posts: data.posts,
    setPosts: data.setPosts,
    composerLang: lang.composerLang,
    preferredLanguage: lang.preferredLanguage,
    activeNav,
    feedTab,
    searchQuery,
    myFriends: friends.myFriends,
    triggerToast
  });

  const chat = useChat({
    supabase,
    currentUser,
    messages: data.messages,
    setMessages: data.setMessages,
    setGroups: data.setGroups,
    preferredLanguage: lang.preferredLanguage,
    triggerToast
  });

  const call = useCall({ triggerToast });

  const voice = useVoiceToText({
    preferredLanguage: lang.preferredLanguage,
    triggerToast
  });

  const speech = useTextToSpeech();

  const account = useProfileActions({
    supabase,
    currentUser,
    setCurrentUser,
    posts: data.posts,
    myFriends: friends.myFriends,
    triggerToast
  });

  // ----- profile picture upload -----
  const handleAvatarUpload = async (file) => {

    if (!supabase || !currentUser?.id) {
      triggerToast('Please log in before uploading a picture.');
      return;
    }

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      triggerToast('Please select a JPG, PNG, or WebP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      triggerToast('Image must not exceed 5 MB.');
      return;
    }

    setAvatarUploading(true);

    try {
      const extension = file.type.split('/')[1];
      const filePath = `${currentUser.id}/avatar-${Date.now()}.${extension}`;

      const { data: uploadData, error: uploadError } =
        await supabase.storage
          .from('avatars')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type
          });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from('avatars')
        .getPublicUrl(uploadData.path);

      const avatarUrl = publicData.publicUrl;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', currentUser.id);

      if (profileError) throw profileError;

      setCurrentUser((previousUser) => ({
        ...previousUser,
        avatar_url: avatarUrl
      }));

      triggerToast('Profile picture updated successfully!');

    } catch (error) {
      console.error('Avatar upload error:', error);
      triggerToast(
        error.message || 'Could not upload profile picture.'
      );
    } finally {
      setAvatarUploading(false);
    }
  };

  // ----- cover photo upload -----
  const handleCoverUpload = async (file) => {

    if (!supabase || !currentUser?.id) {
      triggerToast('Please log in before uploading a cover photo.');
      return;
    }

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      triggerToast('Please select a JPG, PNG, or WebP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      triggerToast('Cover photo must not exceed 5 MB.');
      return;
    }

    setCoverUploading(true);

    try {
      const extension = file.type.split('/')[1];
      const filePath = `${currentUser.id}/cover-${Date.now()}.${extension}`;

      const { data: uploadData, error: uploadError } =
        await supabase.storage
          .from('avatars')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type
          });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from('avatars')
        .getPublicUrl(uploadData.path);

      const coverUrl = publicData.publicUrl;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ cover_url: coverUrl })
        .eq('id', currentUser.id);

      if (profileError) throw profileError;

      setCurrentUser((previousUser) => ({
        ...previousUser,
        cover_url: coverUrl
      }));

      triggerToast('Cover photo updated successfully!');

    } catch (error) {
      console.error('Cover photo upload error:', error);
      triggerToast(
        error.message || 'Could not upload cover photo.'
      );
    } finally {
      setCoverUploading(false);
    }
  };

  // ----- voice note recording -----
  const recorder = useVoiceNoteRecorder({
    supabase,
    currentUser,
    triggerToast,

    onVoiceNoteReady: async (targetKey, voiceUrl, duration) => {
      if (targetKey === 'chat' && chat.activeChatTarget) {
        await chat.handleSendChatMessage({
          text: `🎤 Voice note (${duration}s)`,
          voiceNoteUrl: voiceUrl
        });
      } else if (targetKey.startsWith('comment-')) {
        await feed.handleAddComment(
          targetKey.replace('comment-', ''),
          `🎤 Voice comment (${duration}s)`,
          voiceUrl
        );
      }
    }
  });

  // ----- open chat -----
  const openChatWith = (person) => {
    chat.openDirectChat(person);
    setActiveNav('messages');
  };

  // ----- Supabase modal -----
  const supabaseModal = supabaseModalOpen && (
    <SupabaseConfigModal
      config={supabaseConfig}
      isDark={theme.isDark}
      onClose={() => setSupabaseModalOpen(false)}
      onSave={(cfg) => {
        saveSupabaseSettings(cfg);
        setSupabaseModalOpen(false);
        triggerToast('Supabase credentials saved!');
      }}
    />
  );

  // ----- logged out -----
  if (!currentUser) {
    return (
      <>
        <AuthPage
          auth={auth}
          theme={theme}
          supabase={supabase}
          onToggleTheme={toggleTheme}
          onOpenSupabaseModal={() => setSupabaseModalOpen(true)}
          triggerToast={triggerToast}
        />

        {supabaseModal}

        <Toast message={toastMessage} />
      </>
    );
  }

  // ----- logged in -----
  const textSizeClass = getTextSizeClass(fontSizeScale);

  const showFeed = [
    'home',
    'explore',
    'saved',
    'profile'
  ].includes(activeNav);

  return (
    <div className={`app-shell ${theme.isDark ? 'dark-mode' : 'light-mode'}`}>

      <Toast message={toastMessage} />

      <Header
        theme={theme}
        currentUser={currentUser}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onToggleTheme={toggleTheme}
        supabaseConnected={Boolean(supabase)}
        onOpenSupabaseModal={() => setSupabaseModalOpen(true)}
        incomingRequestsCount={friends.incomingRequests.length}
        onNavigate={setActiveNav}
      />

      {/* Main responsive layout */}
      <div className="app-layout">

        <Sidebar
          theme={theme}
          activeNav={activeNav}
          onNavigate={setActiveNav}
          incomingRequestsCount={friends.incomingRequests.length}
          onLogout={auth.logout}
        />

        <main className="app-main">

          {activeNav === 'profile' && (
            <ProfileView
              theme={theme}
              currentUser={currentUser}
              friendsCount={friends.myFriends.length}
              postsCount={feed.visiblePosts.length}
              onEdit={account.openEditProfile}
              onLogout={auth.logout}
              onAvatarUpload={handleAvatarUpload}
              avatarUploading={avatarUploading}
              onCoverUpload={handleCoverUpload}
              coverUploading={coverUploading}
            />
          )}

          {activeNav === 'friends' && (
            <FriendsView
              theme={theme}
              incomingRequests={friends.incomingRequests}
              discoverPeople={friends.discoverPeople}
              getFriendshipStatus={friends.getFriendshipStatus}
              onAcceptRequest={friends.handleAcceptFriendRequest}
              onSendRequest={friends.handleSendFriendRequest}
              onViewProfile={account.setSelectedProfileModal}
              onOpenChat={openChatWith}
            />
          )}

          {activeNav === 'messages' && (
            <MessagesView
              theme={theme}
              currentUser={currentUser}
              chat={chat}
              myFriends={friends.myFriends}
              groups={data.groups}
              preferredLanguage={lang.preferredLanguage}
              autoTranslate={lang.autoTranslate}
              speech={speech}
              voice={voice}
              recorder={recorder}
              call={call}
              triggerToast={triggerToast}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              theme={theme}
              currentUser={currentUser}
              fontSizeScale={fontSizeScale}
              onChangeFontSize={setFontSizeScale}
              onToggleTwoFactor={account.toggleTwoFactor}
              onExportBackup={account.exportBackup}
              onDeleteAccount={account.deleteAccount}
            />
          )}

          {(activeNav === 'home' || activeNav === 'explore') && (
            <>
              <FeedHeader
                theme={theme}
                activeNav={activeNav}
                feedTab={feedTab}
                onChangeFeedTab={setFeedTab}
                friendsCount={friends.myFriends.length}
              />

              <PostComposer
                theme={theme}
                currentUser={currentUser}
                feed={feed}
                composerLang={lang.composerLang}
                onChangeComposerLang={lang.setComposerLang}
                voice={voice}
              />
            </>
          )}

          {showFeed && (
            <PostsFeed
              theme={theme}
              activeNav={activeNav}
              feed={feed}
              lang={lang}
              speech={speech}
              voice={voice}
              recorder={recorder}
              textSizeClass={textSizeClass}
              triggerToast={triggerToast}
              supabase={supabase}
            />
          )}

        </main>

        <RightSidebar
          theme={theme}
          preferredLanguage={lang.preferredLanguage}
          onChangeLanguage={lang.changeLanguage}
          autoTranslate={lang.autoTranslate}
          onToggleAutoTranslate={() => lang.setAutoTranslate(!lang.autoTranslate)}
          discoverPeople={friends.discoverPeople}
          getFriendshipStatus={friends.getFriendshipStatus}
          onViewProfile={account.setSelectedProfileModal}
          onSendFriendRequest={friends.handleSendFriendRequest}
          onAcceptFriendRequest={friends.handleAcceptFriendRequest}
          onOpenChat={openChatWith}
          onSeeAll={() => setActiveNav('friends')}
        />

      </div>

      <MobileNav
        theme={theme}
        activeNav={activeNav}
        onNavigate={setActiveNav}
      />

      {/* Overlays and pop-ups */}
      <CallOverlay call={call} />

      {account.selectedProfileModal && (
        <UserProfileModal
          person={account.selectedProfileModal}
          theme={theme}
          friendshipStatus={friends.getFriendshipStatus(account.selectedProfileModal.id)}
          onClose={() => account.setSelectedProfileModal(null)}
          onOpenChat={() => {
            openChatWith(account.selectedProfileModal);
            account.setSelectedProfileModal(null);
          }}
          onAddFriend={() => {
            friends.handleSendFriendRequest(account.selectedProfileModal);
            account.setSelectedProfileModal(null);
          }}
          onBlock={() => {
            account.blockUser(account.selectedProfileModal);
            account.setSelectedProfileModal(null);
          }}
        />
      )}

      {chat.createGroupModalOpen && (
        <CreateGroupModal
          theme={theme}
          chat={chat}
          myFriends={friends.myFriends}
        />
      )}

      {account.editProfileOpen && (
        <EditProfileModal
          theme={theme}
          profileForm={account.profileForm}
          setProfileForm={account.setProfileForm}
          onSave={account.saveProfile}
          onClose={account.closeEditProfile}
        />
      )}

      {supabaseModal}

    </div>
  );
}
