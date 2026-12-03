
import ChatList from './ChatList.jsx';
import ChatWindow from './ChatWindow.jsx';
import './MessagesView.css';

export default function MessagesView({
  theme,
  currentUser,
  chat,
  myFriends,
  groups,
  preferredLanguage,
  autoTranslate,
  speech,
  voice,
  recorder,
  call,
  triggerToast
}) {
  const { isDark } = theme;

  return (
    <div className={`messages-view ${isDark ? 'dark-mode' : 'light-mode'}`}>
      <ChatList
        theme={theme}
        chat={chat}
        myFriends={myFriends}
        groups={groups}
      />

      <ChatWindow
        theme={theme}
        currentUser={currentUser}
        chat={chat}
        preferredLanguage={preferredLanguage}
        autoTranslate={autoTranslate}
        speech={speech}
        voice={voice}
        recorder={recorder}
        call={call}
        triggerToast={triggerToast}
      />
    </div>
  );
}
