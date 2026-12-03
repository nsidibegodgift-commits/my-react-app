import { Home, Compass, UserPlus, MessageCircle, Bookmark, Edit3, Settings } from 'lucide-react';

export const SIDEBAR_NAV = [
  { id: 'home', label: 'Home Feed', icon: Home },
  { id: 'explore', label: 'Videos', icon: Compass },
  { id: 'friends', label: 'Add Friends', icon: UserPlus, showRequestBadge: true },
  { id: 'messages', label: 'Messages & Calls', icon: MessageCircle },
  { id: 'saved', label: 'Saved Posts', icon: Bookmark },
  { id: 'profile', label: 'My Profile', icon: Edit3 },
  { id: 'settings', label: 'Privacy & Settings', icon: Settings }
];

export const MOBILE_NAV = [
  { id: 'home', label: 'Feed', icon: Home },
  { id: 'explore', label: 'Videos', icon: Compass },
  { id: 'friends', label: 'Friends', icon: UserPlus },
  { id: 'messages', label: 'Chat', icon: MessageCircle },
  { id: 'profile', label: 'Profile', icon: Edit3 }
];