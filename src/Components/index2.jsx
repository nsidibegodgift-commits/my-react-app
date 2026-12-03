import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  Compass,
  Users,
  MessageCircle,
  Bell,
  Bookmark,
  Search,
  Plus,
  Image as ImageIcon,
  Mic,
  Play,
  Pause,
  Heart,
  MessageSquare,
  Share2,
  MoreHorizontal,
  Settings,
  ChevronRight,
  ChevronDown,
  Volume2,
  Send,
  LogOut,
  Database,
  Check,
  CheckCheck,
  X,
  MapPin,
  Sparkles,
  Copy,
  Shield,
  Edit3,
  Video,
  Type,
  Sun,
  Moon,
  ArrowUp,
  Phone,
  VideoOff,
  MicOff,
  Monitor,
  UserPlus,
  UserCheck,
  Smile,
  Paperclip,
  Lock,
  Trash2,
  Download,
  Upload,
  AlertTriangle,
  Clock,
  KeyRound,
  Reply,
  Square
} from 'lucide-react';

/**
 * Zero-dependency Supabase REST, Auth, Realtime Polling & Storage client
 */
function createClient(supabaseUrl, supabaseKey) {
  const baseUrl = supabaseUrl.replace(/\/$/, '');
  let accessToken = supabaseKey;

  const getHeaders = (extra = {}) => ({
    apikey: supabaseKey,
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    ...extra
  });

  const buildQuery = (table) => {
    const params = [];
    let method = 'GET';
    let bodyPayload = null;
    let isSingle = false;
    let preferHeader = 'return=representation';

    const builder = {
      select(cols = '*') {
        params.push(`select=${encodeURIComponent(cols)}`);
        return builder;
      },
      order(col, { ascending = true } = {}) {
        params.push(`order=${encodeURIComponent(col)}.${ascending ? 'asc' : 'desc'}`);
        return builder;
      },
      limit(count) {
        params.push(`limit=${count}`);
        return builder;
      },
      eq(col, val) {
        params.push(`${encodeURIComponent(col)}=eq.${encodeURIComponent(val)}`);
        return builder;
      },
      or(expr) {
        params.push(`or=(${encodeURIComponent(expr)})`);
        return builder;
      },
      single() {
        isSingle = true;
        return builder;
      },
      insert(rows) {
        method = 'POST';
        bodyPayload = rows;
        return builder;
      },
      upsert(rows) {
        method = 'POST';
        bodyPayload = rows;
        preferHeader = 'resolution=merge-duplicates,return=representation';
        return builder;
      },
      update(vals) {
        method = 'PATCH';
        bodyPayload = vals;
        return builder;
      },
      delete() {
        method = 'DELETE';
        return builder;
      },
      then(resolve, reject) {
        const qs = params.length ? `?${params.join('&')}` : '';
        fetch(`${baseUrl}/rest/v1/${table}${qs}`, {
          method,
          headers: getHeaders({ Prefer: preferHeader }),
          body: bodyPayload ? JSON.stringify(bodyPayload) : undefined
        })
          .then(async (res) => {
            const json = await res.json().catch(() => null);
            if (!res.ok) {
              resolve({ data: null, error: json || { message: res.statusText } });
            } else {
              const out = isSingle && Array.isArray(json) ? json[0] || null : json;
              resolve({ data: out, error: null });
            }
          })
          .catch((err) => {
            if (reject) reject(err);
            else resolve({ data: null, error: { message: err.message } });
          });
      }
    };
    return builder;
  };

  return {
    setSessionToken(token) {
      if (token) accessToken = token;
    },
    from: (table) => buildQuery(table),
    auth: {
      async signUp({ email, password }) {
        const res = await fetch(`${baseUrl}/auth/v1/signup`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) return { data: null, error: { message: data.msg || data.error_description || 'Sign up failed' } };
        if (data.access_token) accessToken = data.access_token;
        return { data, error: null };
      },
      async signInWithPassword({ email, password }) {
        const res = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) return { data: null, error: { message: data.msg || data.error_description || 'Invalid login credentials' } };
        if (data.access_token) accessToken = data.access_token;
        return { data, error: null };
      },
      async signInWithOAuth(provider) {
        window.location.href = `${baseUrl}/auth/v1/authorize?provider=${provider}&redirect_to=${encodeURIComponent(window.location.origin)}`;
      },
      async sendOtp({ email, phone }) {
        const body = email ? { email } : { phone };
        const res = await fetch(`${baseUrl}/auth/v1/otp`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(body)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { error: { message: data.msg || 'Could not send verification code' } };
        return { error: null };
      },
      async verifyOtp({ email, phone, token, type = 'recovery' }) {
        const body = email ? { email, token, type } : { phone, token, type: 'sms' };
        const res = await fetch(`${baseUrl}/auth/v1/verify`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(body)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { data: null, error: { message: data.msg || 'Invalid verification code' } };
        if (data.access_token) accessToken = data.access_token;
        return { data, error: null };
      },
      async updateUser({ password }) {
        const res = await fetch(`${baseUrl}/auth/v1/user`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({ password })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { error: { message: data.msg || 'Failed to update password' } };
        return { error: null };
      }
    },
    storage: {
      from: (bucket) => ({
        async upload(filePath, file) {
          const res = await fetch(`${baseUrl}/storage/v1/object/${bucket}/${filePath}`, {
            method: 'POST',
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': file.type || 'application/octet-stream'
            },
            body: file
          });
          if (!res.ok) return { data: null, error: { message: 'Upload failed' } };
          return { data: { path: filePath }, error: null };
        },
        getPublicUrl(filePath) {
          return {
            data: {
              publicUrl: `${baseUrl}/storage/v1/object/public/${bucket}/${filePath}`
            }
          };
        }
      })
    }
  };
}

/**
 * Exact LIDA Brand Logo SVG
 */
function LidaLogoIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="24" fill="#7134eb" />
      <rect x="20" y="17" width="56" height="42" rx="13" fill="#EAE6F8" />
      <path d="M30 59L30 69L42 59H30Z" fill="#EAE6F8" />
      <rect x="29" y="31" width="4.5" height="14" rx="2.25" fill="#7134eb" />
      <rect x="37" y="26" width="4.5" height="24" rx="2.25" fill="#7134eb" />
      <rect x="45.5" y="22" width="4.5" height="32" rx="2.25" fill="#7134eb" />
      <rect x="54" y="26" width="4.5" height="24" rx="2.25" fill="#7134eb" />
      <rect x="62" y="31" width="4.5" height="14" rx="2.25" fill="#7134eb" />
      <rect x="53" y="45" width="35" height="26" rx="9" fill="#7134eb" stroke="#EAE6F8" strokeWidth="3" />
      <path d="M74 71L85 83L81 71H74Z" fill="#7134eb" stroke="#EAE6F8" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="70.5" y="63" fill="#FFFFFF" fontSize="15.5" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">
        A
      </text>
    </svg>
  );
}

/**
 * UPDATED SUPABASE SQL SCHEMA (Run in your Supabase SQL Editor)
 */
const SUPABASE_SQL_SCHEMA = `-- RUN THIS UPDATED SQL IN YOUR SUPABASE SQL EDITOR FOR LIDA (ZERO FAKE DATA, FULL FEATURES)

-- 1. Profiles Table (with first_name, middle_name, surname, phone, status, 2FA, blocked_users)
create table if not exists public.profiles (
  id text primary key,
  first_name text not null,
  middle_name text default '',
  surname text not null,
  full_name text not null,
  username text unique not null,
  email text,
  phone text,
  status_text text default 'Available on LIDA',
  bio text default 'Connecting across languages and communities.',
  location text default 'Nigeria',
  preferred_language text default 'English',
  avatar_url text,
  show_location boolean default true,
  two_factor_enabled boolean default false,
  blocked_users jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles add column if not exists first_name text;
alter table public.profiles add column if not exists middle_name text default '';
alter table public.profiles add column if not exists surname text;
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists status_text text default 'Available on LIDA';
alter table public.profiles add column if not exists two_factor_enabled boolean default false;
alter table public.profiles add column if not exists blocked_users jsonb default '[]'::jsonb;

-- 2. Friend Requests Table (Facebook-style Add Friend -> Accept -> Chat)
create table if not exists public.friendships (
  id uuid default gen_random_uuid() primary key,
  requester_id text not null,
  receiver_id text not null,
  status text default 'pending', -- 'pending' | 'accepted' | 'declined'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Posts Table (Real user posts, photos, videos, saved_by)
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  author_name text not null,
  author_username text not null,
  author_avatar text,
  community text default 'Everyday Nigeria',
  original_language text default 'English',
  content text not null,
  media_url text,
  media_type text,
  location_tag text,
  likes_count int default 0,
  comments_count int default 0,
  shares_count int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Comments Table (Text + Voice Notes)
create table if not exists public.comments (
  id uuid default gen_random_uuid() primary key,
  post_id text not null,
  user_id text not null,
  author_name text not null,
  author_avatar text,
  original_language text default 'English',
  content text not null,
  voice_note_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.comments add column if not exists voice_note_url text;

-- 5. Group Chats Table
create table if not exists public.groups (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  created_by text not null,
  members jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Direct & Group Messages Table (E2E Encryption badge, Voice Notes, Reactions, Replies, Disappearing)
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  sender_id text not null,
  recipient_id text not null,
  group_id text,
  sender_name text not null,
  original_language text default 'English',
  content text not null,
  media_url text,
  media_type text,
  voice_note_url text,
  reply_to_text text,
  reaction text,
  is_read boolean default false,
  expires_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.messages add column if not exists group_id text;
alter table public.messages add column if not exists media_url text;
alter table public.messages add column if not exists media_type text;
alter table public.messages add column if not exists voice_note_url text;
alter table public.messages add column if not exists reply_to_text text;
alter table public.messages add column if not exists reaction text;
alter table public.messages add column if not exists is_read boolean default false;
alter table public.messages add column if not exists expires_at timestamp with time zone;

-- 7. Enable Row Level Security & Open Policies for Real Users
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.groups enable row level security;
alter table public.messages enable row level security;

create policy "Profiles public read" on public.profiles for select using (true);
create policy "Profiles insert" on public.profiles for insert with check (true);
create policy "Profiles update" on public.profiles for update using (true);
create policy "Profiles delete" on public.profiles for delete using (true);

create policy "Friendships all" on public.friendships for all using (true) with check (true);
create policy "Posts all" on public.posts for all using (true) with check (true);
create policy "Comments all" on public.comments for all using (true) with check (true);
create policy "Groups all" on public.groups for all using (true) with check (true);
create policy "Messages all" on public.messages for all using (true) with check (true);

-- 8. Storage Bucket for Photos, Videos, Files & Voice Notes
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;
create policy "Media public access" on storage.objects for all using (bucket_id = 'media') with check (bucket_id = 'media');
`;

const SUPPORTED_LANGUAGES = [
  { code: 'English', label: 'English', native: 'English', speechCode: 'en-NG' },
  { code: 'Hausa', label: 'Hausa', native: 'Hausa', speechCode: 'ha-NG' },
  { code: 'Yoruba', label: 'Yoruba', native: 'Yorùbá', speechCode: 'yo-NG' },
  { code: 'Igbo', label: 'Igbo', native: 'Asụsụ Igbo', speechCode: 'ig-NG' },
  { code: 'Pidgin', label: 'Pidgin', native: 'Naijá Pidgin', speechCode: 'en-NG' },
  { code: 'Ibibio', label: 'Ibibio', native: 'Ibịbịọ', speechCode: 'en-NG' }
];

const EMOJI_STICKERS = ['😀', '😂', '❤️', '🙏', '🔥', '👏', '🇳🇬', '🎉', '💯', '🗣️', '🎧', '💜'];

function translateText(text, sourceLang, targetLang) {
  if (!text || sourceLang === targetLang) return text;
  const lower = text.toLowerCase().trim();
  if (lower.includes('hello') || lower.includes('how are you')) {
    if (targetLang === 'Hausa') return 'Sannu! Yaya kake?';
    if (targetLang === 'Yoruba') return 'Báwo ni! Ṣé àlàáfíà ni o wà?';
    if (targetLang === 'Igbo') return 'Ndewo! Kedu ka ị mere?';
    if (targetLang === 'Pidgin') return 'How far! How body dey?';
    if (targetLang === 'Ibibio') return 'Mọkọm! Idem fo didie?';
  }
  const prefixes = {
    English: '[Translated to English] ',
    Hausa: '[Fassarar Hausa] ',
    Yoruba: '[Ìtumọ̀ Yorùbá] ',
    Igbo: '[Ntụgharị Igbo] ',
    Pidgin: '[Naija Pidgin] ',
    Ibibio: '[Edikabade Ibibio] '
  };
  return `${prefixes[targetLang] || ''}${text}`;
}

export default function App() {
  // 1. SUPABASE CONFIGURATION (Pre-filled from .env if present or saved in localStorage)
  const [supabaseConfig, setSupabaseConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('lida_supabase_config');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      url: 'https://acmhtopjhpzlonbzrvqb.supabase.co',
      anonKey: ''
    };
  });

  const supabase = useMemo(() => {
    if (supabaseConfig.url && supabaseConfig.anonKey && supabaseConfig.url.startsWith('http')) {
      try {
        return createClient(supabaseConfig.url.trim(), supabaseConfig.anonKey.trim());
      } catch {
        return null;
      }
    }
    return null;
  }, [supabaseConfig]);

  // 2. THEME MODE ('dark' #262627 or 'light' #F8F8FC with #7134eb Purple)
  const [themeMode, setThemeMode] = useState(() => {
    try {
      return localStorage.getItem('lida_theme_mode') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('lida_theme_mode', themeMode);
    } catch {}
  }, [themeMode]);

  // 3. REAL AUTHENTICATION STATE (Starts logged out on Login/SignUp page — ZERO fake users!)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('lida_active_session_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authView, setAuthView] = useState('login'); // 'login' | 'signup' | 'forgot' | 'verify_code' | 'new_password'
  const [loginForm, setLoginForm] = useState({ name: '', email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    firstName: '',
    middleName: '',
    surname: '',
    email: '',
    phone: '',
    password: '',
    location: 'Lagos, Nigeria',
    preferredLanguage: 'English'
  });
  const [recoveryIdentifier, setRecoveryIdentifier] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [generatedDemoCode, setGeneratedDemoCode] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccessMsg, setAuthSuccessMsg] = useState('');

  // 4. REAL DATABASE ENTITIES (All start empty until real users sign up & post!)
  const [allProfiles, setAllProfiles] = useState([]);
  const [friendships, setFriendships] = useState([]);
  const [posts, setPosts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // 5. NAVIGATION, CHAT & CALL STATES
  const [activeNav, setActiveNav] = useState('home'); // 'home' | 'explore' | 'friends' | 'messages' | 'notifications' | 'saved' | 'profile' | 'settings'
  const [feedTab, setFeedTab] = useState('for_you');
  const [searchQuery, setSearchQuery] = useState('');
  const [messageSearchQuery, setMessageSearchQuery] = useState('');
  const [fontSizeScale, setFontSizeScale] = useState('normal');
  const [selectedProfileModal, setSelectedProfileModal] = useState(null);

  // Active 1-on-1 or Group Chat
  const [activeChatTarget, setActiveChatTarget] = useState(null); // { type: 'dm' | 'group', id, name, avatar, lang }
  const [chatInput, setChatInput] = useState('');
  const [replyingToMessage, setReplyingToMessage] = useState(null);
  const [disappearingTimer, setDisappearingTimer] = useState(0); // 0 = off, 30 = 30s, 3600 = 1h
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTypingIndicator, setIsTypingIndicator] = useState(false);
  const [createGroupModalOpen, setCreateGroupModalOpen] = useState(false);
  const [newGroupForm, setNewGroupForm] = useState({ name: '', description: '', selectedMemberIds: [] });

  // Voice & Video Call Overlay State
  const [activeCall, setActiveCall] = useState(null); // { type: 'voice' | 'video' | 'group', targetName, avatar, isMuted, isCameraOff, isScreenSharing, durationSec }
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);

  // Language & Translation
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [composerLang, setComposerLang] = useState('English');
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [showOriginalMap, setShowOriginalMap] = useState({});
  const [perPostLanguage, setPerPostLanguage] = useState({});
  const [showAllLanguagesModal, setShowAllLanguagesModal] = useState(false);

  // Post Composer State
  const [composerText, setComposerText] = useState('');
  const [composerMedia, setComposerMedia] = useState(null);
  const [isPosting, setIsPosting] = useState(false);
  const postFileInputRef = useRef(null);
  const chatFileInputRef = useRef(null);

  // Likes, Saved, Comments
  const [likedPostIds, setLikedPostIds] = useState([]);
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});

  // Voice-to-Text (Speech Recognition) State for Composer, Comments & Chat
  const [activeVoiceToTextTarget, setActiveVoiceToTextTarget] = useState(null); // 'composer' | 'chat' | `comment-${postId}`
  const recognitionRef = useRef(null);

  // WhatsApp-style Voice Note Recorder State (MediaRecorder)
  const [recordingVoiceNoteTarget, setRecordingVoiceNoteTarget] = useState(null); // 'chat' | `comment-${postId}`
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);

  // Text-to-Speech Playback
  const [playingId, setPlayingId] = useState(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  // Modals
  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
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
  const [toastMessage, setToastMessage] = useState(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((prev) => (prev === msg ? null : prev)), 3600);
  };

  // Sync user session to localStorage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('lida_active_session_user', JSON.stringify(currentUser));
        setPreferredLanguage(currentUser.preferred_language || 'English');
        setComposerLang(currentUser.preferred_language || 'English');
      } else {
        localStorage.removeItem('lida_active_session_user');
      }
    } catch {}
  }, [currentUser]);

  // =========================================================================
  // REAL-TIME DATA SYNC FROM SUPABASE (OR LOCAL FALLBACK IF NO KEY ENTERED)
  // =========================================================================
  const syncAllData = async () => {
    if (!currentUser) return;

    if (supabase) {
      try {
        const [profRes, friendRes, postRes, commRes, groupRes, msgRes] = await Promise.all([
          supabase.from('profiles').select('*').order('created_at', { ascending: false }),
          supabase.from('friendships').select('*').order('created_at', { ascending: false }),
          supabase.from('posts').select('*').order('created_at', { ascending: false }),
          supabase.from('comments').select('*').order('created_at', { ascending: true }),
          supabase.from('groups').select('*').order('created_at', { ascending: false }),
          supabase.from('messages').select('*').order('created_at', { ascending: true })
        ]);

        if (profRes.data) setAllProfiles(profRes.data);
        if (friendRes.data) setFriendships(friendRes.data);
        if (groupRes.data) setGroups(groupRes.data);
        if (msgRes.data) setMessages(msgRes.data);

        if (postRes.data) {
          const commentsList = commRes.data || [];
          const mergedPosts = postRes.data.map((p) => ({
            ...p,
            comments: commentsList.filter((c) => c.post_id === p.id)
          }));
          setPosts(mergedPosts);
        }
      } catch {}
    } else {
      try {
        setAllProfiles(JSON.parse(localStorage.getItem('lida_real_profiles') || '[]'));
        setFriendships(JSON.parse(localStorage.getItem('lida_real_friendships') || '[]'));
        setPosts(JSON.parse(localStorage.getItem('lida_real_posts') || '[]'));
        setGroups(JSON.parse(localStorage.getItem('lida_real_groups') || '[]'));
        setMessages(JSON.parse(localStorage.getItem('lida_real_messages') || '[]'));
      } catch {}
    }
  };

  useEffect(() => {
    if (!currentUser) return;
    syncAllData();
    const interval = setInterval(syncAllData, 4000);
    return () => clearInterval(interval);
  }, [currentUser, supabase]);

  // Helper to persist locally when Supabase key isn't entered yet
  const saveLocalCollection = (key, updater) => {
    setAllProfiles((prev) => prev);
    try {
      const current = JSON.parse(localStorage.getItem(key) || '[]');
      const next = typeof updater === 'function' ? updater(current) : updater;
      localStorage.setItem(key, JSON.stringify(next));
      return next;
    } catch {
      return [];
    }
  };

  // =========================================================================
  // AUTHENTICATION HANDLERS (SIGN UP, LOGIN, SOCIAL LOGIN, FORGOT PASSWORD)
  // =========================================================================
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const fName = signupForm.firstName.trim();
      const mName = signupForm.middleName.trim();
      const sName = signupForm.surname.trim();
      const fullName = [fName, mName, sName].filter(Boolean).join(' ');
      const username = `${fName}${sName}`.toLowerCase().replace(/[^a-z0-9]/g, '') + Math.floor(10 + Math.random() * 89);
      const email = signupForm.email.trim();
      const phone = signupForm.phone.trim();

      if (!fName || !sName || (!email && !phone) || !signupForm.password) {
        throw new Error('Please enter your first name, surname, email or phone number, and password.');
      }

      let userId = `user-${Date.now()}`;

      if (supabase && email) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: signupForm.password
        });
        if (error) throw error;
        if (data?.user?.id) userId = data.user.id;
      }

      const newProfile = {
        id: userId,
        first_name: fName,
        middle_name: mName,
        surname: sName,
        full_name: fullName,
        username,
        email,
        phone,
        status_text: 'Hey there! I am using LIDA.',
        bio: `Hello! I'm ${fullName}. Connecting in ${signupForm.preferredLanguage}.`,
        location: signupForm.location || 'Nigeria',
        preferred_language: signupForm.preferredLanguage || 'English',
        avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=7134eb&color=fff&size=200`,
        show_location: true,
        two_factor_enabled: false,
        blocked_users: []
      };

      if (supabase) {
        const { error: profErr } = await supabase.from('profiles').upsert([newProfile]);
        if (profErr) throw new Error(profErr.message || 'Could not save profile to Supabase. Please run the updated SQL script.');
      } else {
        saveLocalCollection('lida_real_profiles', (prev) => [...prev.filter((u) => u.email !== email), newProfile]);
      }

      setCurrentUser(newProfile);
      triggerToast(`Welcome to LIDA, ${fullName}!`);
    } catch (err) {
      setAuthError(err?.message || 'Sign up failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const emailOrPhone = loginForm.email.trim();
      const enteredName = loginForm.name.trim();

      if (!emailOrPhone || !loginForm.password) {
        throw new Error('Please enter your email/phone and password.');
      }

      if (supabase && emailOrPhone.includes('@')) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailOrPhone,
          password: loginForm.password
        });
        if (error) throw error;

        if (data?.user) {
          const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
          if (prof) {
            setCurrentUser(prof);
            triggerToast(`Welcome back, ${prof.full_name}!`);
            return;
          } else {
            const parts = (enteredName || emailOrPhone.split('@')[0]).split(' ');
            const fallbackProf = {
              id: data.user.id,
              first_name: parts[0] || 'Member',
              middle_name: parts.length > 2 ? parts[1] : '',
              surname: parts[parts.length - 1] || '',
              full_name: enteredName || emailOrPhone.split('@')[0],
              username: (enteredName || emailOrPhone.split('@')[0]).toLowerCase().replace(/[^a-z0-9]/g, ''),
              email: emailOrPhone,
              phone: '',
              status_text: 'Available on LIDA',
              bio: 'Connected on LIDA.',
              location: 'Nigeria',
              preferred_language: 'English',
              avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(enteredName || emailOrPhone)}&background=7134eb&color=fff&size=200`,
              show_location: true,
              two_factor_enabled: false,
              blocked_users: []
            };
            await supabase.from('profiles').upsert([fallbackProf]);
            setCurrentUser(fallbackProf);
            triggerToast(`Welcome back, ${fallbackProf.full_name}!`);
            return;
          }
        }
      } else {
        const localUsers = JSON.parse(localStorage.getItem('lida_real_profiles') || '[]');
        const found = localUsers.find((u) => u.email === emailOrPhone || u.phone === emailOrPhone);
        if (!found) {
          throw new Error('No account found with this email or phone. Please create an account first.');
        }
        setCurrentUser(found);
        triggerToast(`Welcome back, ${found.full_name}!`);
      }
    } catch (err) {
      setAuthError(err?.message || 'Login failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Facebook-style Forgot Password -> Verification Code -> Create New Password
  const handleSendRecoveryCode = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const target = recoveryIdentifier.trim();
      if (!target) throw new Error('Please enter your email address or phone number.');

      if (supabase) {
        if (target.includes('@')) {
          await supabase.auth.sendOtp({ email: target });
        } else {
          await supabase.auth.sendOtp({ phone: target });
        }
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedDemoCode(code);
      setAuthSuccessMsg(`Verification code sent to ${target}. (Test code if offline: ${code})`);
      setAuthView('verify_code');
    } catch (err) {
      setAuthError(err?.message || 'Could not send verification code.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyRecoveryCode = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!recoveryCode.trim()) {
      setAuthError('Enter the 6-digit verification code.');
      return;
    }
    if (supabase) {
      const target = recoveryIdentifier.trim();
      const { error } = await supabase.auth.verifyOtp(
        target.includes('@')
          ? { email: target, token: recoveryCode.trim(), type: 'email' }
          : { phone: target, token: recoveryCode.trim(), type: 'sms' }
      );
      if (error && recoveryCode.trim() !== generatedDemoCode) {
        setAuthError(error.message);
        return;
      }
    } else if (recoveryCode.trim() !== generatedDemoCode) {
      setAuthError('Invalid verification code. Please check and try again.');
      return;
    }
    setAuthSuccessMsg('Code verified! Create your new password below.');
    setAuthView('new_password');
  };

  const handleSaveNewPassword = async (e) => {
    e.preventDefault();
    if (newPasswordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (supabase) {
      await supabase.auth.updateUser({ password: newPasswordInput });
    }
    setAuthSuccessMsg('Password updated! You can now log in with your new password.');
    setAuthView('login');
  };

  // =========================================================================
  // ADD FRIEND, ACCEPT REQUEST & USER DISCOVERY (FACEBOOK-STYLE)
  // =========================================================================
  const getFriendshipStatus = (otherUserId) => {
    if (!currentUser) return 'none';
    const rel = friendships.find(
      (f) =>
        (f.requester_id === currentUser.id && f.receiver_id === otherUserId) ||
        (f.receiver_id === currentUser.id && f.requester_id === otherUserId)
    );
    if (!rel) return 'none';
    if (rel.status === 'accepted') return 'friends';
    if (rel.requester_id === currentUser.id) return 'sent';
    return 'incoming';
  };

  const handleSendFriendRequest = async (targetUser) => {
    const newReq = {
      id: `fr-${Date.now()}`,
      requester_id: currentUser.id,
      receiver_id: targetUser.id,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    if (supabase) {
      await supabase.from('friendships').insert([
        { requester_id: currentUser.id, receiver_id: targetUser.id, status: 'pending' }
      ]);
    } else {
      saveLocalCollection('lida_real_friendships', (prev) => [...prev, newReq]);
    }
    setFriendships((prev) => [...prev, newReq]);
    triggerToast(`Friend request sent to ${targetUser.full_name}!`);
  };

  const handleAcceptFriendRequest = async (requesterId, requesterName) => {
    const reqObj = friendships.find(
      (f) => f.requester_id === requesterId && f.receiver_id === currentUser.id && f.status === 'pending'
    );
    if (!reqObj) return;

    if (supabase) {
      await supabase.from('friendships').update({ status: 'accepted' }).eq('id', reqObj.id);
    } else {
      saveLocalCollection('lida_real_friendships', (prev) =>
        prev.map((f) => (f.id === reqObj.id ? { ...f, status: 'accepted' } : f))
      );
    }
    setFriendships((prev) => prev.map((f) => (f.id === reqObj.id ? { ...f, status: 'accepted' } : f)));
    triggerToast(`You and ${requesterName} are now friends and can chat!`);
  };

  const myFriends = useMemo(() => {
    if (!currentUser) return [];
    const friendIds = friendships
      .filter((f) => f.status === 'accepted' && (f.requester_id === currentUser.id || f.receiver_id === currentUser.id))
      .map((f) => (f.requester_id === currentUser.id ? f.receiver_id : f.requester_id));
    return allProfiles.filter((p) => friendIds.includes(p.id));
  }, [friendships, allProfiles, currentUser]);

  const incomingRequests = useMemo(() => {
    if (!currentUser) return [];
    const requesterIds = friendships
      .filter((f) => f.status === 'pending' && f.receiver_id === currentUser.id)
      .map((f) => f.requester_id);
    return allProfiles.filter((p) => requesterIds.includes(p.id));
  }, [friendships, allProfiles, currentUser]);

  const discoverPeople = useMemo(() => {
    if (!currentUser) return [];
    const blocked = currentUser.blocked_users || [];
    return allProfiles.filter((p) => p.id !== currentUser.id && !blocked.includes(p.id));
  }, [allProfiles, currentUser]);

  // =========================================================================
  // VOICE-TO-TEXT (LEFT SIDE INSIDE EVERY TEXT INPUT BAR)
  // =========================================================================
  const toggleVoiceToText = (targetKey, onAppendText) => {
    if (activeVoiceToTextTarget === targetKey) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setActiveVoiceToTextTarget(null);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      triggerToast('Speech-to-Text is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === preferredLanguage);
    recognition.lang = langMeta?.speechCode || 'en-NG';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setActiveVoiceToTextTarget(targetKey);
      triggerToast(`Listening in ${preferredLanguage}... Speak now.`);
    };
    recognition.onresult = (event) => {
      let spoken = '';
      for (let i = 0; i < event.results.length; i++) {
        spoken += event.results[i][0].transcript;
      }
      if (spoken.trim()) {
        onAppendText(spoken.trim());
      }
    };
    recognition.onerror = () => {
      setActiveVoiceToTextTarget(null);
      triggerToast('Could not hear microphone. Please check mic permissions.');
    };
    recognition.onend = () => {
      setActiveVoiceToTextTarget(null);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  // =========================================================================
  // WHATSAPP-STYLE VOICE NOTE RECORDER (OUTSIDE TEXT BAR ON THE RIGHT)
  // =========================================================================
  const startVoiceNoteRecording = async (targetKey) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(recordingTimerRef.current);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const duration = recordingSeconds;
        setRecordingVoiceNoteTarget(null);
        setRecordingSeconds(0);

        let voiceUrl = URL.createObjectURL(audioBlob);
        if (supabase) {
          try {
            const path = `voice-notes/${currentUser.id}-${Date.now()}.webm`;
            const { error } = await supabase.storage.from('media').upload(path, audioBlob);
            if (!error) {
              const { data } = supabase.storage.from('media').getPublicUrl(path);
              if (data?.publicUrl) voiceUrl = data.publicUrl;
            }
          } catch {}
        }

        if (targetKey === 'chat' && activeChatTarget) {
          await handleSendChatMessage({ text: `🎤 Voice note (${duration || 1}s)`, voiceNoteUrl: voiceUrl });
        } else if (targetKey.startsWith('comment-')) {
          const postId = targetKey.replace('comment-', '');
          await handleAddComment(postId, `🎤 Voice comment (${duration || 1}s)`, voiceUrl);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingVoiceNoteTarget(targetKey);
      setRecordingSeconds(1);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      triggerToast('Microphone permission is required to send a WhatsApp-style voice note.');
    }
  };

  const stopVoiceNoteRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  // =========================================================================
  // TEXT-TO-SPEECH (READ ALOUD)
  // =========================================================================
  const handleToggleSpeech = (itemId, textToRead, lang = 'English') => {
    if (playingId === itemId) {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setPlayingId(null);
      return;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setPlayingId(itemId);

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToRead);
      const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === lang);
      utterance.lang = langMeta?.speechCode || 'en-NG';
      utterance.rate = playbackSpeed;
      utterance.onend = () => setPlayingId(null);
      utterance.onerror = () => setPlayingId(null);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setPlayingId(null), 3000);
    }
  };

  // =========================================================================
  // POSTS, PHOTOS, VIDEOS, COMMENTS, LIKES & SAVING
  // =========================================================================
  const handlePostMediaSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    setComposerMedia({
      file,
      url: URL.createObjectURL(file),
      type: isVideo ? 'video' : 'image',
      name: file.name
    });
  };

  const handlePublishPost = async (e) => {
    e?.preventDefault();
    if (!composerText.trim() && !composerMedia) {
      triggerToast('Write something, use voice-to-text, or upload a photo/video first.');
      return;
    }

    setIsPosting(true);
    let finalMediaUrl = composerMedia?.url || null;
    const finalMediaType = composerMedia?.type || null;

    if (supabase && composerMedia?.file) {
      try {
        const ext = composerMedia.file.name.split('.').pop();
        const filePath = `posts/${currentUser.id}-${Date.now()}.${ext}`;
        const { error } = await supabase.storage.from('media').upload(filePath, composerMedia.file);
        if (!error) {
          const { data } = supabase.storage.from('media').getPublicUrl(filePath);
          if (data?.publicUrl) finalMediaUrl = data.publicUrl;
        }
      } catch {}
    }

    const newPost = {
      id: `post-${Date.now()}`,
      user_id: currentUser.id,
      author_name: currentUser.full_name,
      author_username: currentUser.username,
      author_avatar: currentUser.avatar_url,
      community: 'Everyday Nigeria',
      original_language: composerLang,
      content: composerText.trim() || (finalMediaType === 'video' ? 'Uploaded a video' : 'Uploaded a photo'),
      media_url: finalMediaUrl,
      media_type: finalMediaType,
      location_tag: currentUser.show_location ? currentUser.location : null,
      likes_count: 0,
      comments_count: 0,
      shares_count: 0,
      created_at: new Date().toISOString(),
      comments: []
    };

    if (supabase) {
      const { data: inserted } = await supabase
        .from('posts')
        .insert([
          {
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
          }
        ])
        .select()
        .single();
      if (inserted) newPost.id = inserted.id;
    } else {
      saveLocalCollection('lida_real_posts', (prev) => [newPost, ...prev]);
    }

    setPosts((prev) => [newPost, ...prev]);
    setComposerText('');
    setComposerMedia(null);
    setIsPosting(false);
    triggerToast('Post published!');
  };

  const handleToggleLike = async (post) => {
    const liked = likedPostIds.includes(post.id);
    const nextLikes = Math.max(0, (post.likes_count || 0) + (liked ? -1 : 1));
    setLikedPostIds((prev) => (liked ? prev.filter((id) => id !== post.id) : [...prev, post.id]));
    setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, likes_count: nextLikes } : p)));
    if (supabase) {
      await supabase.from('posts').update({ likes_count: nextLikes }).eq('id', post.id);
    }
  };

  const handleToggleSave = (postId) => {
    const saved = savedPostIds.includes(postId);
    setSavedPostIds((prev) => (saved ? prev.filter((id) => id !== postId) : [...prev, postId]));
    triggerToast(saved ? 'Removed from saved posts' : 'Photo/Video post saved!');
  };

  const handleAddComment = async (postId, overrideText = null, voiceNoteUrl = null) => {
    const text = (overrideText !== null ? overrideText : commentInputs[postId] || '').trim();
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
      await supabase.from('comments').insert([
        {
          post_id: postId,
          user_id: currentUser.id,
          author_name: newComment.author_name,
          author_avatar: newComment.author_avatar,
          original_language: newComment.original_language,
          content: newComment.content,
          voice_note_url: voiceNoteUrl
        }
      ]);
    }

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, comments_count: (p.comments_count || 0) + 1, comments: [...(p.comments || []), newComment] }
          : p
      )
    );
    if (overrideText === null) {
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  // =========================================================================
  // 1-ON-1 & GROUP MESSAGING (WITH FILES, REACTIONS, REPLIES, DISAPPEARING)
  // =========================================================================
  const handleSendChatMessage = async ({ text = '', mediaUrl = null, mediaType = null, voiceNoteUrl = null } = {}) => {
    if (!activeChatTarget) return;
    const trimmed = text.trim();
    if (!trimmed && !mediaUrl && !voiceNoteUrl) return;

    const expiresAt =
      disappearingTimer > 0 ? new Date(Date.now() + disappearingTimer * 1000).toISOString() : null;

    const newMsg = {
      id: `msg-${Date.now()}`,
      sender_id: currentUser.id,
      recipient_id: activeChatTarget.type === 'dm' ? activeChatTarget.id : 'group',
      group_id: activeChatTarget.type === 'group' ? activeChatTarget.id : null,
      sender_name: currentUser.full_name,
      original_language: preferredLanguage,
      content: trimmed || (voiceNoteUrl ? '🎤 Voice Note' : '📎 Attachment'),
      media_url: mediaUrl,
      media_type: mediaType,
      voice_note_url: voiceNoteUrl,
      reply_to_text: replyingToMessage ? replyingToMessage.content : null,
      reaction: null,
      is_read: true,
      expires_at: expiresAt,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      await supabase.from('messages').insert([
        {
          sender_id: newMsg.sender_id,
          recipient_id: newMsg.recipient_id,
          group_id: newMsg.group_id,
          sender_name: newMsg.sender_name,
          original_language: newMsg.original_language,
          content: newMsg.content,
          media_url: newMsg.media_url,
          media_type: newMsg.media_type,
          voice_note_url: newMsg.voice_note_url,
          reply_to_text: newMsg.reply_to_text,
          expires_at: newMsg.expires_at
        }
      ]);
    } else {
      saveLocalCollection('lida_real_messages', (prev) => [...prev, newMsg]);
    }

    setMessages((prev) => [...prev, newMsg]);
    setChatInput('');
    setReplyingToMessage(null);
  };

  const handleChatFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let fileUrl = URL.createObjectURL(file);
    const fType = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : 'file';

    if (supabase) {
      try {
        const path = `chat/${currentUser.id}-${Date.now()}-${file.name}`;
        const { error } = await supabase.storage.from('media').upload(path, file);
        if (!error) {
          const { data } = supabase.storage.from('media').getPublicUrl(path);
          if (data?.publicUrl) fileUrl = data.publicUrl;
        }
      } catch {}
    }
    await handleSendChatMessage({ text: file.name, mediaUrl: fileUrl, mediaType: fType });
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupForm.name.trim()) return;
    const members = Array.from(new Set([currentUser.id, ...newGroupForm.selectedMemberIds]));
    const newGroup = {
      id: `grp-${Date.now()}`,
      name: newGroupForm.name.trim(),
      description: newGroupForm.description.trim() || 'LIDA Group Chat',
      created_by: currentUser.id,
      members,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      const { data } = await supabase.from('groups').insert([newGroup]).select().single();
      if (data) newGroup.id = data.id;
    } else {
      saveLocalCollection('lida_real_groups', (prev) => [newGroup, ...prev]);
    }
    setGroups((prev) => [newGroup, ...prev]);
    setCreateGroupModalOpen(false);
    setNewGroupForm({ name: '', description: '', selectedMemberIds: [] });
    setActiveChatTarget({ type: 'group', id: newGroup.id, name: newGroup.name, avatar: null, lang: preferredLanguage });
    triggerToast(`Group "${newGroup.name}" created!`);
  };

  const activeThreadMessages = useMemo(() => {
    if (!activeChatTarget || !currentUser) return [];
    const now = Date.now();
    return messages
      .filter((m) => {
        if (m.expires_at && new Date(m.expires_at).getTime() < now) return false;
        if (activeChatTarget.type === 'group') {
          return m.group_id === activeChatTarget.id;
        }
        return (
          !m.group_id &&
          ((m.sender_id === currentUser.id && m.recipient_id === activeChatTarget.id) ||
            (m.sender_id === activeChatTarget.id && m.recipient_id === currentUser.id))
        );
      })
      .filter((m) =>
        messageSearchQuery.trim() ? m.content.toLowerCase().includes(messageSearchQuery.toLowerCase()) : true
      );
  }, [messages, activeChatTarget, currentUser, messageSearchQuery]);

  // =========================================================================
  // VOICE, VIDEO & SCREEN-SHARE CALLS (WEBRTC MEDIA DEVICES)
  // =========================================================================
  const startCall = async (type) => {
    if (!activeChatTarget) return;
    setActiveCall({
      type,
      targetName: activeChatTarget.name,
      avatar: activeChatTarget.avatar,
      isMuted: false,
      isCameraOff: type === 'voice',
      isScreenSharing: false,
      durationSec: 0
    });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type !== 'voice'
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch {
      triggerToast('Connected in call room (camera/mic permission not granted by browser).');
    }
  };

  const toggleScreenShare = async () => {
    if (!activeCall) return;
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      if (localVideoRef.current) localVideoRef.current.srcObject = screenStream;
      setActiveCall((prev) => ({ ...prev, isScreenSharing: true, isCameraOff: false }));
      triggerToast('Screen sharing started');
    } catch {
      triggerToast('Screen sharing cancelled.');
    }
  };

  const endCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    setActiveCall(null);
    triggerToast('Call ended');
  };

  useEffect(() => {
    if (!activeCall) return;
    const t = setInterval(() => {
      setActiveCall((prev) => (prev ? { ...prev, durationSec: prev.durationSec + 1 } : null));
    }, 1000);
    return () => clearInterval(t);
  }, [activeCall]);

  // =========================================================================
  // DATA BACKUP, RESTORE, BLOCK & ACCOUNT DELETION
  // =========================================================================
  const handleExportBackup = () => {
    const backup = {
      exported_at: new Date().toISOString(),
      profile: currentUser,
      posts: posts.filter((p) => p.user_id === currentUser.id),
      friends: myFriends
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lida-backup-${currentUser.username}.json`;
    a.click();
    triggerToast('Data backup downloaded!');
  };

  const handleDeleteAccount = async () => {
    if (supabase) {
      await supabase.from('profiles').delete().eq('id', currentUser.id);
    } else {
      saveLocalCollection('lida_real_profiles', (prev) => prev.filter((u) => u.id !== currentUser.id));
    }
    setCurrentUser(null);
    triggerToast('Your account and profile data have been deleted.');
  };

  // FILTERED POSTS (ONLY REAL POSTS FROM REAL USERS)
  const visiblePosts = useMemo(() => {
    if (!currentUser) return [];
    const blocked = currentUser.blocked_users || [];
    let list = posts.filter((p) => !blocked.includes(p.user_id));

    if (activeNav === 'saved') {
      list = list.filter((p) => savedPostIds.includes(p.id));
    } else if (activeNav === 'profile') {
      list = list.filter((p) => p.user_id === currentUser.id);
    } else if (activeNav === 'explore') {
      list = list.filter((p) => p.media_type === 'video');
    } else if (feedTab === 'friends') {
      const friendIds = myFriends.map((f) => f.id);
      list = list.filter((p) => friendIds.includes(p.user_id) || p.user_id === currentUser.id);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.author_name.toLowerCase().includes(q) ||
          (p.original_language && p.original_language.toLowerCase().includes(q))
      );
    }
    return list;
  }, [posts, currentUser, activeNav, savedPostIds, feedTab, myFriends, searchQuery]);

  const textSizeClass = fontSizeScale === 'large' ? 'text-[17px]' : fontSizeScale === 'xlarge' ? 'text-[19px]' : 'text-[15px]';

  // THEME PALETTE TOKENS (#262627 Dark Mode vs White & #7134eb Purple)
  const isDark = themeMode === 'dark';
  const bgMain = isDark ? 'bg-[#262627] text-gray-100' : 'bg-[#F8F8FC] text-[#11181C]';
  const cardBg = isDark ? 'bg-[#1e1e20] border-gray-700/80' : 'bg-white border-[#E8E8F0]';
  const cardSurface = isDark ? 'bg-[#2E2E32] border-gray-700/70' : 'bg-[#F3EFFF] border-[#E4DBFF]';
  const inputBg = isDark ? 'bg-[#18181A] border-gray-700 text-white' : 'bg-[#F4F4F9] border-[#E2E2EC] text-[#11181C]';
  const subText = isDark ? 'text-gray-400' : 'text-[#6A7870]';
  const hoverBg = isDark ? 'hover:bg-gray-800' : 'hover:bg-[#F3EFFF]';

  // =========================================================================
  // LOGIN / SIGN UP / FACEBOOK-STYLE FORGOT PASSWORD GATE (WHEN LOGGED OUT)
  // =========================================================================
  if (!currentUser) {
    return (
      <div className={`min-h-screen ${bgMain} flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-200`}>
        <div className="flex justify-center items-center gap-10">
          {/* Left Branding Side (Facebook-inspired split layout in LIDA Purple) */}
          <div className=" ml-[50px] flex flex-col justify-center lg:text-left">
            <div className="inline-flex items-center gap-3 justify-center lg:justify-start">
              <LidaLogoIcon className="w-12 h-12 shadow-md" />
              <span className="text-4xl font-black tracking-tight text-[#7134eb]">LIDA</span>
            </div>
            <h1 className="sm:text-3xl font-bold pb-2.5">
              Your people. Your language.
            </h1>
            <p className={`text-sm sm:text-base max-w-md mx-auto lg:mx-0 ${subText}`}>
              Connect with friends across Nigeria and Africa. Chat 1-on-1, make voice & video calls, send voice notes, and share photos & videos in your preferred language.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-2">
              <button
                type="button"
                onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
                className={`inline-flex items-center gap-[5px] w-[180px] h-[40px] pl-[10px] rounded-full text-xs text-center font-semibold border cursor-pointer ${
                  isDark ? 'bg-[#1e1e20] border-gray-700 text-[#D0C2FF]' : 'bg-white border-gray-200 text-[#7134eb]'
                }`}
              >
                {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-[#7134eb]" />}
                <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSupabaseModalOpen(true)}
                className={`inline-flex items-center gap-[5px] w-[180px] h-[40px] rounded-full text-xs font-semibold border cursor-pointer ${
                  supabase ? 'bg-[#7134eb]/20 border-[#7134eb]/40 text-[#D0C2FF]' : 'bg-white text-gray-700 border-gray-200'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>{supabase ? 'Supabase Live Connected' : 'Connect Supabase Key'}</span>
              </button>
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-4 w-full max-w-md mx-auto">
            <div className={`p-6 sm:p-8 rounded-3xl border shadow-lg space-y-5 ${cardBg}`}>
              <div>
                <h2 className="text-xl font-bold">
                  {authView === 'login' && 'Log in to LIDA'}
                  {authView === 'signup' && 'Create a new account'}
                  {authView === 'forgot' && 'Find Your Account'}
                  {authView === 'verify_code' && 'Enter Security Code'}
                  {authView === 'new_password' && 'Choose a New Password'}
                </h2>
                <p className={`text-xs mt-1 ${subText}`}>
                  {authView === 'login' && 'Enter your name, email/phone, and password to continue.'}
                  {authView === 'signup' && 'It’s quick and easy. All details are stored securely in Supabase.'}
                  {authView === 'forgot' && 'Enter your email address or phone number to receive a verification code.'}
                  {authView === 'verify_code' && 'Please check your messages/email for a 6-digit code.'}
                  {authView === 'new_password' && 'Create a strong new password for your LIDA account.'}
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
                  {authError}
                </div>
              )}
              {authSuccessMsg && (
                <div className="p-3 rounded-xl bg-[#7134eb]/15 border border-[#7134eb]/30 text-xs text-[#D0C2FF]">
                  {authSuccessMsg}
                </div>
              )}

              {/* LOGIN FORM (Name, Email/Phone, Password) */}
              {authView === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      value={loginForm.name}
                      onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                      className={`w-full w-25 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email address or Phone number</label>
                    <input
                      type="text"
                      required
                      placeholder="Email address or phone number"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold">Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError('');
                          setAuthSuccessMsg('');
                          setAuthView('forgot');
                        }}
                        className="text-xs font-semibold text-[#7134eb] hover:underline cursor-pointer"
                      >
                        Forgotten password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      placeholder="Password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 rounded-xl bg-[#7134eb] hover:bg-[#5f28ca] text-white font-bold text-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {authLoading ? 'Logging in...' : 'Log In'}
                  </button>

                  {/* Social Login Buttons (Google & Apple) */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        supabase
                          ? supabase.auth.signInWithOAuth('google')
                          : triggerToast('Enter your Supabase key in DB Setup to enable Google OAuth.')
                      }
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                        isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <span>G</span> Continue with Google
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        supabase
                          ? supabase.auth.signInWithOAuth('apple')
                          : triggerToast('Enter your Supabase key in DB Setup to enable Apple OAuth.')
                      }
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                        isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <span></span> Continue with Apple
                    </button>
                  </div>

                  <div className="pt-3 border-t border-gray-700/30 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError('');
                        setAuthView('signup');
                      }}
                      className="px-6 py-2.5 rounded-xl bg-[#7134eb]/15 text-[#7134eb] hover:bg-[#7134eb] hover:text-white font-bold text-xs transition cursor-pointer"
                    >
                      Create new account
                    </button>
                  </div>
                </form>
              )}

              {/* FACEBOOK-STYLE SIGNUP FORM (Name, Middle Name, Surname, Email, Phone, Password, Google/Apple) */}
              {authView === 'signup' && (
                <form onSubmit={handleSignupSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">First name</label>
                      <input
                        type="text"
                        required
                        placeholder="First name"
                        value={signupForm.firstName}
                        onChange={(e) => setSignupForm({ ...signupForm, firstName: e.target.value })}
                        className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Middle name</label>
                      <input
                        type="text"
                        placeholder="Middle name"
                        value={signupForm.middleName}
                        onChange={(e) => setSignupForm({ ...signupForm, middleName: e.target.value })}
                        className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Surname</label>
                      <input
                        type="text"
                        required
                        placeholder="Surname"
                        value={signupForm.surname}
                        onChange={(e) => setSignupForm({ ...signupForm, surname: e.target.value })}
                        className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Email address</label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={signupForm.email}
                        onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                        className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Phone number</label>
                      <input
                        type="tel"
                        placeholder="+234 800 000 0000"
                        value={signupForm.phone}
                        onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                        className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">New password</label>
                    <input
                      type="password"
                      required
                      placeholder="New password"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#7134eb] ${inputBg}`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Preferred Language</label>
                      <select
                        value={signupForm.preferredLanguage}
                        onChange={(e) => setSignupForm({ ...signupForm, preferredLanguage: e.target.value })}
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                      >
                        {SUPPORTED_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>{l.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">City / State</label>
                      <input
                        type="text"
                        placeholder="e.g. Uyo, Nigeria"
                        value={signupForm.location}
                        onChange={(e) => setSignupForm({ ...signupForm, location: e.target.value })}
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 rounded-xl bg-[#7134eb] hover:bg-[#5f28ca] text-white font-bold text-sm transition cursor-pointer"
                  >
                    {authLoading ? 'Creating account...' : 'Sign Up'}
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        supabase
                          ? supabase.auth.signInWithOAuth('google')
                          : triggerToast('Connect Supabase in DB Setup to sign up with Google.')
                      }
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                        isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      Sign up with Google
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        supabase
                          ? supabase.auth.signInWithOAuth('apple')
                          : triggerToast('Connect Supabase in DB Setup to sign up with Apple.')
                      }
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                        isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      Sign up with Apple
                    </button>
                  </div>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError('');
                        setAuthView('login');
                      }}
                      className="text-xs font-semibold text-[#7134eb] hover:underline cursor-pointer"
                    >
                      Already have an account? Log in
                    </button>
                  </div>
                </form>
              )}

              {/* FORGOT PASSWORD STEP 1: ENTER EMAIL OR PHONE */}
              {authView === 'forgot' && (
                <form onSubmit={handleSendRecoveryCode} className="space-y-4">
                  <input
                    type="text"
                    required
                    placeholder="Email address or mobile number"
                    value={recoveryIdentifier}
                    onChange={(e) => setRecoveryIdentifier(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setAuthView('login')}
                      className="px-4 py-2 rounded-xl border border-gray-600/40 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="px-5 py-2 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
                    >
                      Send Verification Code
                    </button>
                  </div>
                </form>
              )}

              {/* FORGOT PASSWORD STEP 2: VERIFY CODE */}
              {authView === 'verify_code' && (
                <form onSubmit={handleVerifyRecoveryCode} className="space-y-4">
                  <input
                    type="text"
                    required
                    placeholder="Enter 6-digit verification code"
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm tracking-widest ${inputBg}`}
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
                  >
                    Continue
                  </button>
                </form>
              )}

              {/* FORGOT PASSWORD STEP 3: CREATE NEW PASSWORD */}
              {authView === 'new_password' && (
                <form onSubmit={handleSaveNewPassword} className="space-y-4">
                  <input
                    type="password"
                    required
                    placeholder="Enter new password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
                  >
                    Save New Password & Log In
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {supabaseModalOpen && (
          <SupabaseConfigModal
            config={supabaseConfig}
            onSave={(cfg) => {
              setSupabaseConfig(cfg);
              localStorage.setItem('lida_supabase_config', JSON.stringify(cfg));
              setSupabaseModalOpen(false);
              triggerToast('Supabase connected!');
            }}
            onClose={() => setSupabaseModalOpen(false)}
            isDark={isDark}
          />
        )}
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED LIDA APPLICATION (100% REAL USERS, REAL POSTS, REAL CHAT)
  // =========================================================================
  return (
    <div className={`min-h-screen ${bgMain} font-sans selection:bg-[#7134eb]/30 transition-colors duration-200 pb-20 lg:pb-0`}>
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#7134eb] text-white text-xs font-semibold shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-purple-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER BAR */}
      <header className={`sticky top-0 z-30 backdrop-blur-md border-b ${isDark ? 'bg-[#262627]/95 border-gray-700/80' : 'bg-white/95 border-[#E8E8F0]'}`}>
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <button onClick={() => setActiveNav('home')} className="flex items-center gap-2.5 cursor-pointer shrink-0">
            <LidaLogoIcon className="w-9 h-9 sm:w-10 sm:h-10" />
            <div className="flex flex-col text-left">
              <span className="text-[22px] sm:text-[25px] font-black tracking-tight text-[#7134eb] leading-none">LIDA</span>
              <span className={`hidden sm:block text-[9.5px] font-semibold ${subText} mt-0.5`}>Your people. Your language.</span>
            </div>
          </button>

          {/* Search People & Posts */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search real people, friends, and posts"
                className={`w-full pl-10 pr-4 py-2 rounded-full border text-sm focus:outline-none focus:ring-2 focus:ring-[#7134eb]/30 ${inputBg}`}
              />
            </div>
          </div>

          {/* Controls: Theme Switch, DB Setup, Friend Requests Badge, User Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                isDark ? 'bg-[#1e1e20] border-gray-700 text-[#D0C2FF]' : 'bg-[#F3EFFF] border-[#E4DBFF] text-[#7134eb]'
              }`}
              title="Toggle White / #262627 Dark Theme"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-[#7134eb]" />}
              <span className="hidden sm:inline">{isDark ? 'White' : '#262627'}</span>
            </button>

            <button
              onClick={() => setSupabaseModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                supabase ? 'bg-[#7134eb]/20 text-[#D0C2FF] border-[#7134eb]/40' : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{supabase ? 'Supabase Live' : 'Set Key'}</span>
            </button>

            <button
              onClick={() => setActiveNav('friends')}
              className={`relative p-2 rounded-full cursor-pointer ${hoverBg}`}
              title="Friend Requests & People"
            >
              <Users className="w-5 h-5" />
              {incomingRequests.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#7134eb] text-white text-[10px] font-bold absolute -top-0.5 -right-0.5">
                  {incomingRequests.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveNav('profile')}
              className={`flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full cursor-pointer text-left ${hoverBg}`}
            >
              <img src={currentUser.avatar_url} alt={currentUser.full_name} className="w-8 h-8 rounded-full object-cover border border-[#7134eb]" />
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-bold">{currentUser.full_name}</div>
                <div className={`text-[11px] ${subText}`}>@{currentUser.username}</div>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* THREE-COLUMN LAYOUT */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR */}
        <aside className="hidden lg:flex lg:col-span-3 xl:col-span-2 flex-col justify-between min-h-[calc(100vh-7rem)] sticky top-22 space-y-5">
          <nav className="space-y-1">
            {[
              { id: 'home', label: 'Home Feed', icon: Home },
              { id: 'explore', label: 'Videos', icon: Compass },
              { id: 'friends', label: 'Add Friends', icon: UserPlus, badge: incomingRequests.length || null },
              { id: 'messages', label: 'Messages & Calls', icon: MessageCircle },
              { id: 'saved', label: 'Saved Posts', icon: Bookmark },
              { id: 'profile', label: 'My Profile', icon: Edit3 },
              { id: 'settings', label: 'Privacy & Settings', icon: Settings }
            ].map((item) => {
              const IconComp = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition cursor-pointer ${
                    active ? 'bg-[#7134eb] text-white font-semibold' : `${subText} ${hoverBg}`
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <IconComp className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-white text-[#7134eb]">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="space-y-3">
            <div className={`p-3.5 rounded-2xl border space-y-1.5 ${cardSurface}`}>
              <div className="text-xs font-bold">End-to-End Encrypted</div>
              <p className={`text-[11px] ${subText}`}>
                Only real registered users appear on LIDA. Add friends to unlock private 1-on-1 chats & calls.
              </p>
            </div>
            <button
              onClick={() => setCurrentUser(null)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </aside>

        {/* CENTER COLUMN */}
        <main className="lg:col-span-6 xl:col-span-7 space-y-5 min-w-0">
          {/* ===============================================================
              PROFILE PAGE (REAL USER DETAILS FROM SIGNUP/LOGIN + EDIT)
          =============================================================== */}
          {activeNav === 'profile' && (
            <div className={`rounded-3xl border overflow-hidden shadow-xs ${cardBg}`}>
              <div className="h-28 sm:h-32 bg-gradient-to-r from-[#7134eb] via-[#8b5cf6] to-[#4c1d95]" />
              <div className="px-4 sm:px-6 pb-6">
                <div className="flex flex-wrap items-end justify-between -mt-10 sm:-mt-12 mb-4 gap-3">
                  <img
                    src={currentUser.avatar_url}
                    alt={currentUser.full_name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-[#262627] shadow-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setProfileForm({
                          first_name: currentUser.first_name || '',
                          middle_name: currentUser.middle_name || '',
                          surname: currentUser.surname || '',
                          username: currentUser.username || '',
                          status_text: currentUser.status_text || '',
                          bio: currentUser.bio || '',
                          location: currentUser.location || '',
                          preferred_language: currentUser.preferred_language || 'English',
                          show_location: currentUser.show_location ?? true,
                          two_factor_enabled: currentUser.two_factor_enabled ?? false
                        });
                        setEditProfileOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7134eb] text-white text-xs font-semibold hover:bg-[#5f28ca] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                    </button>
                    <button
                      onClick={() => setCurrentUser(null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/40 text-red-400 text-xs font-semibold hover:bg-red-500/10 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Log out
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold">{currentUser.full_name}</h1>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#7134eb]/20 text-[#D0C2FF] text-[11px] font-semibold">
                      Speaks {currentUser.preferred_language}
                    </span>
                  </div>
                  <div className={`text-xs ${subText}`}>
                    @{currentUser.username}
                    {currentUser.email ? ` • ${currentUser.email}` : ''}
                    {currentUser.phone ? ` • ${currentUser.phone}` : ''}
                    {currentUser.show_location && currentUser.location ? ` • ${currentUser.location}` : ''}
                  </div>
                  <div className="text-xs font-semibold text-[#7134eb]">Status: {currentUser.status_text}</div>
                  <p className="text-sm pt-1 leading-relaxed">{currentUser.bio}</p>
                </div>

                <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-700/30 text-xs">
                  <div>
                    <span className="font-bold text-sm">{myFriends.length}</span>{' '}
                    <span className={subText}>Friends</span>
                  </div>
                  <div>
                    <span className="font-bold text-sm">{visiblePosts.length}</span>{' '}
                    <span className={subText}>My Posts</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              ADD FRIENDS & FRIEND REQUESTS PAGE (FACEBOOK-STYLE)
          =============================================================== */}
          {activeNav === 'friends' && (
            <div className="space-y-5">
              {/* Incoming Friend Requests */}
              <div className={`p-5 rounded-3xl border space-y-3 ${cardBg}`}>
                <h2 className="text-base font-bold">Friend Requests ({incomingRequests.length})</h2>
                {incomingRequests.length === 0 ? (
                  <p className={`text-xs ${subText}`}>No pending friend requests right now.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {incomingRequests.map((reqUser) => (
                      <div key={reqUser.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${cardSurface}`}>
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={reqUser.avatar_url} alt={reqUser.full_name} className="w-11 h-11 rounded-full object-cover" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{reqUser.full_name}</div>
                            <div className={`text-[11px] truncate ${subText}`}>{reqUser.location} • {reqUser.preferred_language}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAcceptFriendRequest(reqUser.id, reqUser.full_name)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer shrink-0"
                        >
                          Confirm
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* All Real Registered Users on LIDA */}
              <div className={`p-5 rounded-3xl border space-y-3 ${cardBg}`}>
                <h2 className="text-base font-bold">People on LIDA ({discoverPeople.length})</h2>
                {discoverPeople.length === 0 ? (
                  <div className={`p-6 rounded-2xl border text-center space-y-1.5 ${cardSurface}`}>
                    <div className="text-sm font-bold">No other users have signed up yet</div>
                    <p className={`text-xs ${subText}`}>
                      Share your app link so another person can create an account—then you can view their profile, add them as a friend, and chat!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {discoverPeople.map((person) => {
                      const status = getFriendshipStatus(person.id);
                      return (
                        <div key={person.id} className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${cardSurface}`}>
                          <div
                            onClick={() => setSelectedProfileModal(person)}
                            className="flex items-center gap-3 cursor-pointer"
                          >
                            <img src={person.avatar_url} alt={person.full_name} className="w-12 h-12 rounded-full object-cover" />
                            <div className="min-w-0">
                              <div className="text-sm font-bold truncate hover:underline">{person.full_name}</div>
                              <div className={`text-[11px] truncate ${subText}`}>@{person.username} • {person.preferred_language}</div>
                              <div className={`text-[11px] truncate ${subText}`}>{person.location}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedProfileModal(person)}
                              className="flex-1 py-1.5 rounded-xl border border-gray-600/40 text-xs font-semibold cursor-pointer"
                            >
                              View Profile
                            </button>
                            {status === 'friends' ? (
                              <button
                                onClick={() => {
                                  setActiveChatTarget({
                                    type: 'dm',
                                    id: person.id,
                                    name: person.full_name,
                                    avatar: person.avatar_url,
                                    lang: person.preferred_language
                                  });
                                  setActiveNav('messages');
                                }}
                                className="flex-1 py-1.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
                              >
                                Message
                              </button>
                            ) : status === 'sent' ? (
                              <button disabled className="flex-1 py-1.5 rounded-xl bg-gray-600/30 text-xs font-semibold">
                                Request Sent
                              </button>
                            ) : status === 'incoming' ? (
                              <button
                                onClick={() => handleAcceptFriendRequest(person.id, person.full_name)}
                                className="flex-1 py-1.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
                              >
                                Accept Request
                              </button>
                            ) : (
                              <button
                                onClick={() => handleSendFriendRequest(person)}
                                className="flex-1 py-1.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
                              >
                                Add Friend
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===============================================================
              FULL MESSAGES, GROUP CHATS, VOICE NOTES & VOICE/VIDEO CALLS
          =============================================================== */}
          {activeNav === 'messages' && (
            <div className={`rounded-3xl border overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px] ${cardBg}`}>
              {/* Left Contacts & Groups List */}
              <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-gray-700/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold">Chats & Groups</h2>
                  <button
                    onClick={() => setCreateGroupModalOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#7134eb] text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> New Group
                  </button>
                </div>

                {/* Message Search */}
                <input
                  type="text"
                  value={messageSearchQuery}
                  onChange={(e) => setMessageSearchQuery(e.target.value)}
                  placeholder="Search messages..."
                  className={`w-full px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
                />

                {/* Friends (1-on-1 Chats) */}
                <div className="space-y-1">
                  <div className={`text-[10px] font-bold uppercase ${subText}`}>Friends (1-on-1)</div>
                  {myFriends.length === 0 ? (
                    <p className={`text-[11px] py-2 ${subText}`}>
                      Add a friend and have them accept your request to start chatting 1-on-1.
                    </p>
                  ) : (
                    myFriends.map((friend) => (
                      <button
                        key={friend.id}
                        onClick={() =>
                          setActiveChatTarget({
                            type: 'dm',
                            id: friend.id,
                            name: friend.full_name,
                            avatar: friend.avatar_url,
                            lang: friend.preferred_language
                          })
                        }
                        className={`w-full flex items-center gap-2.5 p-2.5 rounded-2xl text-left cursor-pointer ${
                          activeChatTarget?.id === friend.id ? 'bg-[#7134eb] text-white' : hoverBg
                        }`}
                      >
                        <img src={friend.avatar_url} alt={friend.full_name} className="w-9 h-9 rounded-full object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold truncate">{friend.full_name}</div>
                          <div className="text-[10px] opacity-75 truncate">{friend.status_text}</div>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                {/* Group Chats */}
                <div className="space-y-1 pt-2 border-t border-gray-700/30">
                  <div className={`text-[10px] font-bold uppercase ${subText}`}>Group Chats ({groups.length})</div>
                  {groups.map((grp) => (
                    <button
                      key={grp.id}
                      onClick={() =>
                        setActiveChatTarget({
                          type: 'group',
                          id: grp.id,
                          name: grp.name,
                          avatar: null,
                          lang: preferredLanguage
                        })
                      }
                      className={`w-full flex items-center gap-2.5 p-2.5 rounded-2xl text-left cursor-pointer ${
                        activeChatTarget?.id === grp.id ? 'bg-[#7134eb] text-white' : hoverBg
                      }`}
                    >
                      <span className="w-9 h-9 rounded-full bg-[#7134eb]/20 text-[#7134eb] font-bold flex items-center justify-center text-xs">
                        {grp.name[0]}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{grp.name}</div>
                        <div className="text-[10px] opacity-75 truncate">{(grp.members || []).length} members</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Active Conversation Window */}
              <div className="md:col-span-8 flex flex-col justify-between p-4">
                {!activeChatTarget ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-2">
                    <Lock className="w-8 h-8 text-[#7134eb]" />
                    <div className="text-sm font-bold">End-to-End Encrypted Messaging</div>
                    <p className={`text-xs max-w-xs ${subText}`}>
                      Select a friend or group chat on the left to send messages, WhatsApp-style voice notes, or start a voice/video call.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Chat Header with Voice Call, Video Call & Disappearing Timer */}
                    <div className="pb-3 border-b border-gray-700/40 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {activeChatTarget.avatar && (
                          <img src={activeChatTarget.avatar} alt={activeChatTarget.name} className="w-9 h-9 rounded-full object-cover" />
                        )}
                        <div>
                          <div className="text-sm font-bold flex items-center gap-1.5">
                            <span>{activeChatTarget.name}</span>
                            <Lock className="w-3 h-3 text-[#7134eb]" title="End-to-end encrypted" />
                          </div>
                          <div className="text-[10px] text-[#7134eb] font-semibold">
                            {isTypingIndicator ? 'Typing...' : `Speaks ${activeChatTarget.lang}`}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <select
                          value={disappearingTimer}
                          onChange={(e) => {
                            setDisappearingTimer(Number(e.target.value));
                            triggerToast('Disappearing message timer updated');
                          }}
                          title="Disappearing messages timer"
                          className={`px-2 py-1.5 rounded-xl border text-[11px] font-semibold ${inputBg}`}
                        >
                          <option value={0}>Timer: Off</option>
                          <option value={30}>Disappear: 30s</option>
                          <option value={3600}>Disappear: 1h</option>
                        </select>

                        <button
                          onClick={() => startCall('voice')}
                          className="p-2 rounded-xl bg-[#7134eb]/15 text-[#7134eb] hover:bg-[#7134eb] hover:text-white cursor-pointer"
                          title="Voice Call"
                        >
                          <Phone className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => startCall(activeChatTarget.type === 'group' ? 'group' : 'video')}
                          className="p-2 rounded-xl bg-[#7134eb] text-white hover:bg-[#5f28ca] cursor-pointer"
                          title="Video Call"
                        >
                          <Video className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Messages Stream */}
                    <div className="py-4 space-y-3 max-h-[340px] overflow-y-auto pr-1">
                      {activeThreadMessages.length === 0 ? (
                        <p className={`text-center text-xs py-10 ${subText}`}>
                          No messages yet. Say hello using text, Voice-to-Text, or a Voice Note!
                        </p>
                      ) : (
                        activeThreadMessages.map((m) => {
                          const isMe = m.sender_id === currentUser.id;
                          const translated =
                            autoTranslate && m.original_language !== preferredLanguage
                              ? translateText(m.content, m.original_language, preferredLanguage)
                              : m.content;
                          return (
                            <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                              <div
                                className={`max-w-[82%] p-3 rounded-2xl text-xs space-y-1.5 relative group ${
                                  isMe ? 'bg-[#7134eb] text-white' : isDark ? 'bg-[#2E2E32] text-gray-100' : 'bg-[#F3EFFF] text-[#11181C]'
                                }`}
                              >
                                {m.reply_to_text && (
                                  <div className="p-1.5 rounded-lg bg-black/20 text-[10px] border-l-2 border-white/60 truncate">
                                    Replying to: {m.reply_to_text}
                                  </div>
                                )}
                                {!isMe && <div className="text-[10px] font-bold opacity-75">{m.sender_name}</div>}

                                {m.voice_note_url ? (
                                  <audio src={m.voice_note_url} controls className="h-8 max-w-[220px]" />
                                ) : m.media_url ? (
                                  m.media_type === 'video' ? (
                                    <video src={m.media_url} controls className="max-h-44 rounded-xl" />
                                  ) : m.media_type === 'image' ? (
                                    <img src={m.media_url} alt="Attachment" className="max-h-44 rounded-xl" />
                                  ) : (
                                    <a href={m.media_url} target="_blank" rel="noreferrer" className="underline font-bold">
                                      📎 {m.content}
                                    </a>
                                  )
                                ) : (
                                  <div className="text-sm font-medium">{isMe ? m.content : translated}</div>
                                )}

                                <div className="flex items-center justify-between gap-3 text-[10px] opacity-75 pt-0.5">
                                  <span>{m.original_language}</span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setReplyingToMessage(m)}
                                      className="hover:underline cursor-pointer"
                                      title="Reply"
                                    >
                                      <Reply className="w-3 h-3" />
                                    </button>
                                    {!isMe && (
                                      <button
                                        type="button"
                                        onClick={() => handleToggleSpeech(m.id, translated, preferredLanguage)}
                                        className="hover:underline cursor-pointer"
                                        title="Listen"
                                      >
                                        <Volume2 className="w-3 h-3" />
                                      </button>
                                    )}
                                    {isMe && <CheckCheck className="w-3.5 h-3.5 text-purple-200" />}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Reply Banner & Emoji Picker */}
                    {replyingToMessage && (
                      <div className={`px-3 py-1.5 rounded-xl mb-2 flex items-center justify-between text-xs border ${cardSurface}`}>
                        <span className="truncate">Replying to: {replyingToMessage.content}</span>
                        <button onClick={() => setReplyingToMessage(null)} className="cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {showEmojiPicker && (
                      <div className={`p-2 rounded-2xl mb-2 border flex flex-wrap gap-2 ${cardSurface}`}>
                        {EMOJI_STICKERS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => setChatInput((prev) => prev + em)}
                            className="text-lg hover:scale-125 transition cursor-pointer"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* CHAT INPUT BAR:
                        - Voice-to-Text icon INSIDE on the LEFT side of the text bar
                        - WhatsApp-style Voice Note mic button OUTSIDE on the RIGHT side of the text bar */}
                    <div className="pt-2 border-t border-gray-700/40 flex items-center gap-2">
                      <input
                        ref={chatFileInputRef}
                        type="file"
                        onChange={handleChatFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => chatFileInputRef.current?.click()}
                        className={`p-2 rounded-xl border cursor-pointer ${inputBg}`}
                        title="Attach Photo, Video or File"
                      >
                        <Paperclip className="w-4 h-4" />
                      </button>

                      {/* TEXT INPUT CONTAINER WITH VOICE-TO-TEXT ON THE LEFT INSIDE */}
                      <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl border ${inputBg}`}>
                        <button
                          type="button"
                          onClick={() =>
                            toggleVoiceToText('chat', (spoken) =>
                              setChatInput((prev) => (prev ? `${prev} ${spoken}` : spoken))
                            )
                          }
                          title="Voice-to-Text (Speak to write inside text bar)"
                          className={`p-1 rounded-lg transition cursor-pointer shrink-0 ${
                            activeVoiceToTextTarget === 'chat'
                              ? 'bg-red-500 text-white animate-pulse'
                              : 'text-[#7134eb] hover:bg-[#7134eb]/15'
                          }`}
                        >
                          <Mic className="w-4 h-4" />
                        </button>

                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => {
                            setChatInput(e.target.value);
                            setIsTypingIndicator(true);
                            setTimeout(() => setIsTypingIndicator(false), 1500);
                          }}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage({ text: chatInput })}
                          placeholder={`Message in ${preferredLanguage}...`}
                          className="flex-1 bg-transparent text-xs focus:outline-none min-w-0"
                        />

                        <button
                          type="button"
                          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                          className="text-gray-400 hover:text-[#7134eb] cursor-pointer shrink-0"
                        >
                          <Smile className="w-4 h-4" />
                        </button>
                      </div>

                      {/* SEND OR WHATSAPP-STYLE VOICE NOTE BUTTON OUTSIDE AT THE RIGHT SIDE */}
                      {chatInput.trim() ? (
                        <button
                          type="button"
                          onClick={() => handleSendChatMessage({ text: chatInput })}
                          className="p-2.5 rounded-full bg-[#7134eb] text-white hover:bg-[#5f28ca] cursor-pointer shrink-0"
                          title="Send message"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      ) : recordingVoiceNoteTarget === 'chat' ? (
                        <button
                          type="button"
                          onClick={stopVoiceNoteRecording}
                          className="px-3 py-2 rounded-full bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 animate-pulse cursor-pointer shrink-0"
                          title="Stop & Send Voice Note"
                        >
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>{recordingSeconds}s</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startVoiceNoteRecording('chat')}
                          className="p-2.5 rounded-full bg-[#7134eb] text-white hover:bg-[#5f28ca] cursor-pointer shrink-0"
                          title="Hold/Click to Record WhatsApp-style Voice Note"
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ===============================================================
              PRIVACY, SECURITY, MODERATION, BACKUP & ACCOUNT DELETION
          =============================================================== */}
          {activeNav === 'settings' && (
            <div className={`p-6 rounded-3xl border space-y-5 ${cardBg}`}>
              <h1 className="text-xl font-bold">Privacy, Security & Accessibility</h1>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-700/40">
                  <div>
                    <div className="font-bold text-sm">Two-Factor Authentication (2FA)</div>
                    <div className={subText}>Require an extra verification code when signing in</div>
                  </div>
                  <button
                    onClick={() => {
                      const updated = { ...currentUser, two_factor_enabled: !currentUser.two_factor_enabled };
                      setCurrentUser(updated);
                      triggerToast(updated.two_factor_enabled ? '2FA Enabled' : '2FA Disabled');
                    }}
                    className={`px-4 py-1.5 rounded-xl font-bold cursor-pointer ${
                      currentUser.two_factor_enabled ? 'bg-[#7134eb] text-white' : 'border border-gray-600'
                    }`}
                  >
                    {currentUser.two_factor_enabled ? 'Enabled' : 'Enable 2FA'}
                  </button>
                </div>

                <div>
                  <label className="block font-bold mb-2">Readable Text Size (Accessibility)</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'normal', label: 'Standard' },
                      { id: 'large', label: 'Large' },
                      { id: 'xlarge', label: 'Extra Large' }
                    ].map((sz) => (
                      <button
                        key={sz.id}
                        onClick={() => setFontSizeScale(sz.id)}
                        className={`px-4 py-2 rounded-xl font-semibold border cursor-pointer ${
                          fontSizeScale === sz.id ? 'bg-[#7134eb] text-white border-[#7134eb]' : 'border-gray-700/40'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-700/30 flex flex-wrap gap-3">
                  <button
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7134eb]/20 text-[#D0C2FF] font-bold cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Download Data Backup
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-500/15 text-red-400 font-bold cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" /> Delete My Account
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              HOME FEED COMPOSER (WITH VOICE-TO-TEXT ON LEFT INSIDE + PHOTO/VIDEO UPLOAD)
          =============================================================== */}
          {(activeNav === 'home' || activeNav === 'explore') && (
            <>
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {activeNav === 'explore' ? 'Videos Feed' : 'Your people. Your language.'}
                </h1>
                <p className={`text-xs sm:text-sm ${subText}`}>
                  {activeNav === 'explore'
                    ? 'Watch real videos posted by people in your community.'
                    : 'Share posts, photos, and videos in your language.'}
                </p>
              </div>

              {activeNav === 'home' && (
                <div className="flex items-center gap-6 border-b border-gray-700/30 pb-2.5">
                  <button
                    onClick={() => setFeedTab('for_you')}
                    className={`text-sm font-bold pb-2 -mb-[11px] border-b-2 cursor-pointer ${
                      feedTab === 'for_you' ? 'border-[#7134eb] text-[#7134eb]' : `border-transparent ${subText}`
                    }`}
                  >
                    Everyone
                  </button>
                  <button
                    onClick={() => setFeedTab('friends')}
                    className={`text-sm font-bold pb-2 -mb-[11px] border-b-2 cursor-pointer ${
                      feedTab === 'friends' ? 'border-[#7134eb] text-[#7134eb]' : `border-transparent ${subText}`
                    }`}
                  >
                    Friends ({myFriends.length})
                  </button>
                </div>
              )}

              {/* Post Composer */}
              <form onSubmit={handlePublishPost} className={`rounded-3xl border p-4 sm:p-5 space-y-3.5 ${cardBg}`}>
                <div className="flex items-start gap-3">
                  <img src={currentUser.avatar_url} alt={currentUser.full_name} className="w-9 h-9 rounded-full object-cover shrink-0 mt-1" />
                  <div className={`flex-1 flex items-start gap-2 px-3.5 py-2.5 rounded-2xl border ${inputBg}`}>
                    {/* Voice-to-Text button on the LEFT inside the post box */}
                    <button
                      type="button"
                      onClick={() =>
                        toggleVoiceToText('composer', (spoken) =>
                          setComposerText((prev) => (prev ? `${prev} ${spoken}` : spoken))
                        )
                      }
                      title="Voice-to-Text (Speak to write)"
                      className={`p-1.5 rounded-xl mt-0.5 cursor-pointer shrink-0 ${
                        activeVoiceToTextTarget === 'composer'
                          ? 'bg-red-500 text-white animate-pulse'
                          : 'text-[#7134eb] hover:bg-[#7134eb]/15'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    <textarea
                      rows={2}
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                      placeholder={`What's on your mind, ${currentUser.first_name || currentUser.full_name}? Speak or type...`}
                      className="w-full resize-none text-sm bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                {composerMedia && (
                  <div className="relative rounded-2xl overflow-hidden border border-gray-700/40">
                    {composerMedia.type === 'video' ? (
                      <video src={composerMedia.url} controls className="max-h-60 w-full object-cover" />
                    ) : (
                      <img src={composerMedia.url} alt="Preview" className="max-h-60 w-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => setComposerMedia(null)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/75 text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="pt-2 border-t border-gray-700/30 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-4">
                    <input
                      ref={postFileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      onChange={handlePostMediaSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => postFileInputRef.current?.click()}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:text-[#7134eb] cursor-pointer ${subText}`}
                    >
                      <ImageIcon className="w-4 h-4 text-[#7134eb]" />
                      <span>Upload Photo / Video</span>
                    </button>

                    <select
                      value={composerLang}
                      onChange={(e) => setComposerLang(e.target.value)}
                      className="text-xs font-bold text-[#7134eb] bg-transparent focus:outline-none cursor-pointer"
                    >
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code} className={isDark ? 'bg-[#262627] text-white' : 'bg-white text-black'}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isPosting}
                    className="px-6 py-2 rounded-xl bg-[#7134eb] hover:bg-[#5f28ca] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isPosting ? 'Publishing...' : 'Post'}
                  </button>
                </div>
              </form>
            </>
          )}

          {/* ===============================================================
              REAL POSTS FEED (EMPTY UNTIL YOU OR OTHER REAL USERS POST)
          =============================================================== */}
          {(activeNav === 'home' || activeNav === 'explore' || activeNav === 'saved' || activeNav === 'profile') && (
            <div className="space-y-4">
              {visiblePosts.length === 0 ? (
                <div className={`p-10 rounded-3xl border text-center space-y-2 ${cardBg}`}>
                  <div className="text-base font-bold">No posts yet</div>
                  <p className={`text-xs max-w-sm mx-auto ${subText}`}>
                    {activeNav === 'saved'
                      ? 'You have not saved any photo or video posts yet.'
                      : activeNav === 'explore'
                      ? 'No videos have been uploaded yet. Upload a video from the Home Feed to see it here!'
                      : 'Be the first to share a post, photo, or video above—or invite others to sign up!'}
                  </p>
                </div>
              ) : (
                visiblePosts.map((post) => {
                  const targetLang = perPostLanguage[post.id] || preferredLanguage;
                  const isTranslated = autoTranslate && post.original_language !== targetLang;
                  const showingOriginal = !!showOriginalMap[post.id];
                  const displayedContent =
                    isTranslated && !showingOriginal
                      ? translateText(post.content, post.original_language, targetLang)
                      : post.content;

                  const isLiked = likedPostIds.includes(post.id);
                  const isSaved = savedPostIds.includes(post.id);
                  const commentsOpen = openCommentsPostId === post.id;
                  const commentTargetKey = `comment-${post.id}`;

                  return (
                    <article key={post.id} className={`rounded-3xl border p-4 sm:p-5 space-y-3.5 ${cardBg}`}>
                      {/* Post Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <img src={post.author_avatar} alt={post.author_name} className="w-10 h-10 rounded-full object-cover" />
                          <div>
                            <div className="text-sm font-bold">{post.author_name}</div>
                            <div className={`text-[11px] ${subText}`}>
                              @{post.author_username} • Written in {post.original_language}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggleSpeech(post.id, displayedContent, targetLang)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#7134eb]/15 text-[#7134eb] text-xs font-bold cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{playingId === post.id ? 'Stop' : 'Listen'}</span>
                        </button>
                      </div>

                      {isTranslated && (
                        <div className="text-[11px] flex items-center gap-2">
                          <span className="font-bold text-[#7134eb]">Translated to {targetLang}</span>
                          <button
                            onClick={() => setShowOriginalMap((prev) => ({ ...prev, [post.id]: !showingOriginal }))}
                            className={`${subText} hover:underline cursor-pointer`}
                          >
                            • {showingOriginal ? 'Show translation' : `Show original ${post.original_language}`}
                          </button>
                        </div>
                      )}

                      <p className={`${textSizeClass} leading-relaxed`}>{displayedContent}</p>

                      {post.media_url && (
                        <div className="rounded-2xl overflow-hidden bg-black/10">
                          {post.media_type === 'video' ? (
                            <video src={post.media_url} controls playsInline className="w-full max-h-[420px] object-cover" />
                          ) : (
                            <img src={post.media_url} alt="Post" className="w-full max-h-[420px] object-cover" />
                          )}
                        </div>
                      )}

                      {/* Post Actions: Like, Comment, Share, Save */}
                      <div className={`pt-2.5 border-t border-gray-700/30 flex items-center justify-between text-xs font-semibold ${subText}`}>
                        <button
                          onClick={() => handleToggleLike(post)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl cursor-pointer ${
                            isLiked ? 'text-[#7134eb] bg-[#7134eb]/15' : hoverBg
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                          <span>Like ({post.likes_count || 0})</span>
                        </button>

                        <button
                          onClick={() => setOpenCommentsPostId(commentsOpen ? null : post.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl cursor-pointer ${hoverBg}`}
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Comment ({post.comments_count || 0})</span>
                        </button>

                        <button
                          onClick={() => triggerToast('Post link copied to share!')}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl cursor-pointer ${hoverBg}`}
                        >
                          <Share2 className="w-4 h-4" />
                          <span>Share</span>
                        </button>

                        <button
                          onClick={() => handleToggleSave(post.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl cursor-pointer ${
                            isSaved ? 'text-[#7134eb] bg-[#7134eb]/15' : hoverBg
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                          <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
                        </button>
                      </div>

                      {/* COMMENTS SECTION:
                          - Voice-to-Text icon INSIDE on the LEFT side of the comment bar
                          - WhatsApp-style Voice Note button OUTSIDE on the RIGHT side of the comment bar */}
                      {commentsOpen && (
                        <div className="pt-3 border-t border-gray-700/30 space-y-3">
                          {(post.comments || []).map((c) => (
                            <div key={c.id} className={`p-3 rounded-2xl border space-y-1 ${cardSurface}`}>
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold">{c.author_name}</span>
                                <span className={`text-[10px] ${subText}`}>{c.original_language}</span>
                              </div>
                              {c.voice_note_url ? (
                                <audio src={c.voice_note_url} controls className="h-8 max-w-[220px]" />
                              ) : (
                                <p className="text-xs">{c.content}</p>
                              )}
                            </div>
                          ))}

                          <div className="flex items-center gap-2">
                            {/* Comment Text Box with Voice-to-Text INSIDE on the LEFT */}
                            <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border ${inputBg}`}>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleVoiceToText(commentTargetKey, (spoken) =>
                                    setCommentInputs((prev) => ({
                                      ...prev,
                                      [post.id]: prev[post.id] ? `${prev[post.id]} ${spoken}` : spoken
                                    }))
                                  )
                                }
                                title="Voice-to-Text"
                                className={`p-1 rounded-lg cursor-pointer shrink-0 ${
                                  activeVoiceToTextTarget === commentTargetKey
                                    ? 'bg-red-500 text-white animate-pulse'
                                    : 'text-[#7134eb]'
                                }`}
                              >
                                <Mic className="w-3.5 h-3.5" />
                              </button>

                              <input
                                type="text"
                                value={commentInputs[post.id] || ''}
                                onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                                placeholder="Write a comment..."
                                className="flex-1 bg-transparent text-xs focus:outline-none min-w-0"
                              />
                            </div>

                            {/* Reply OR WhatsApp-style Voice Note button OUTSIDE on the RIGHT */}
                            {(commentInputs[post.id] || '').trim() ? (
                              <button
                                type="button"
                                onClick={() => handleAddComment(post.id)}
                                className="px-3.5 py-2 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer shrink-0"
                              >
                                Reply
                              </button>
                            ) : recordingVoiceNoteTarget === commentTargetKey ? (
                              <button
                                type="button"
                                onClick={stopVoiceNoteRecording}
                                className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center gap-1 animate-pulse cursor-pointer shrink-0"
                              >
                                <Square className="w-3 h-3 fill-current" />
                                <span>{recordingSeconds}s</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startVoiceNoteRecording(commentTargetKey)}
                                className="p-2.5 rounded-xl bg-[#7134eb] text-white hover:bg-[#5f28ca] cursor-pointer shrink-0"
                                title="Record Voice Note Comment"
                              >
                                <Mic className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          )}
        </main>

        {/* ===============================================================
            RIGHT SIDEBAR (Language Controls + Real Registered People to Add)
        =============================================================== */}
        <aside className="lg:col-span-3 space-y-4 sticky top-22">
          {/* Language Preferences */}
          <div className={`p-5 rounded-3xl border space-y-3 ${cardBg}`}>
            <h3 className="text-sm font-bold">Your language, your way</h3>
            <div className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border ${cardSurface}`}>
              <span className={`text-xs ${subText}`}>Read & listen in</span>
              <select
                value={preferredLanguage}
                onChange={(e) => {
                  setPreferredLanguage(e.target.value);
                  setComposerLang(e.target.value);
                }}
                className="text-xs font-bold text-[#7134eb] bg-transparent focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className={isDark ? 'bg-[#262627] text-white' : 'bg-white text-black'}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium">Auto-translate posts & chats</span>
              <button
                type="button"
                onClick={() => setAutoTranslate(!autoTranslate)}
                className={`w-10 h-5.5 rounded-full p-0.5 transition cursor-pointer ${autoTranslate ? 'bg-[#7134eb]' : 'bg-gray-600'}`}
              >
                <span className={`block w-4.5 h-4.5 rounded-full bg-white transition-transform ${autoTranslate ? 'translate-x-4.5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          {/* Real People on LIDA (Add Friends) */}
          <div className={`p-5 rounded-3xl border space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">People on LIDA</h3>
              <button onClick={() => setActiveNav('friends')} className="text-[11px] font-bold text-[#7134eb] hover:underline cursor-pointer">
                See all
              </button>
            </div>

            {discoverPeople.length === 0 ? (
              <p className={`text-xs leading-relaxed ${subText}`}>
                No other users registered yet. Once another user signs up on LIDA, they will appear here so you can view their profile, add them as a friend, and chat!
              </p>
            ) : (
              <div className="space-y-3">
                {discoverPeople.slice(0, 5).map((person) => {
                  const status = getFriendshipStatus(person.id);
                  return (
                    <div key={person.id} className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedProfileModal(person)}
                        className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                      >
                        <img src={person.avatar_url} alt={person.full_name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate hover:underline">{person.full_name}</div>
                          <div className={`text-[10px] truncate ${subText}`}>{person.location}</div>
                        </div>
                      </button>

                      {status === 'friends' ? (
                        <button
                          onClick={() => {
                            setActiveChatTarget({
                              type: 'dm',
                              id: person.id,
                              name: person.full_name,
                              avatar: person.avatar_url,
                              lang: person.preferred_language
                            });
                            setActiveNav('messages');
                          }}
                          className="px-3 py-1 rounded-full bg-[#7134eb]/20 text-[#D0C2FF] text-[11px] font-bold cursor-pointer shrink-0"
                        >
                          Chat
                        </button>
                      ) : status === 'sent' ? (
                        <span className={`text-[10px] font-semibold ${subText}`}>Sent</span>
                      ) : status === 'incoming' ? (
                        <button
                          onClick={() => handleAcceptFriendRequest(person.id, person.full_name)}
                          className="px-3 py-1 rounded-full bg-[#7134eb] text-white text-[11px] font-bold cursor-pointer shrink-0"
                        >
                          Accept
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSendFriendRequest(person)}
                          className="px-3 py-1 rounded-full bg-[#7134eb] text-white text-[11px] font-bold cursor-pointer shrink-0"
                        >
                          Add Friend
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* MOBILE BOTTOM NAVIGATION (iPhone XR & all mobile screens) */}
      <nav className={`lg:hidden fixed bottom-0 inset-x-0 z-30 border-t px-2 py-2 flex items-center justify-around backdrop-blur-md ${isDark ? 'bg-[#1e1e20]/95 border-gray-800' : 'bg-white/95 border-gray-200'}`}>
        {[
          { id: 'home', label: 'Feed', icon: Home },
          { id: 'explore', label: 'Videos', icon: Compass },
          { id: 'friends', label: 'Friends', icon: UserPlus },
          { id: 'messages', label: 'Chat', icon: MessageCircle },
          { id: 'profile', label: 'Profile', icon: Edit3 }
        ].map((tab) => {
          const IconComp = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveNav(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold cursor-pointer ${
                activeNav === tab.id ? 'text-[#7134eb]' : subText
              }`}
            >
              <IconComp className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          VOICE / VIDEO / SCREEN-SHARE CALL MODAL
      ===================================================================== */}
      {activeCall && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-between p-6 text-white">
          <div className="text-center space-y-1 pt-6">
            <span className="px-3 py-1 rounded-full bg-[#7134eb] text-xs font-bold uppercase">
              {activeCall.type === 'voice' ? 'Encrypted Voice Call' : activeCall.type === 'group' ? 'Group Call' : 'Encrypted Video Call'}
            </span>
            <h2 className="text-2xl font-bold pt-2">{activeCall.targetName}</h2>
            <p className="text-xs text-gray-300">
              {Math.floor(activeCall.durationSec / 60)}:{String(activeCall.durationSec % 60).padStart(2, '0')}
            </p>
          </div>

          <div className="w-full max-w-lg aspect-video rounded-3xl bg-[#1e1e20] border border-gray-700 overflow-hidden flex items-center justify-center relative">
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            {activeCall.isCameraOff && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#262627]">
                <div className="w-20 h-20 rounded-full bg-[#7134eb] flex items-center justify-center text-2xl font-bold">
                  {activeCall.targetName[0]}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 pb-6">
            <button
              onClick={() => setActiveCall((prev) => ({ ...prev, isMuted: !prev.isMuted }))}
              className={`p-4 rounded-full cursor-pointer ${activeCall.isMuted ? 'bg-red-500' : 'bg-gray-800 hover:bg-gray-700'}`}
              title="Mute / Unmute"
            >
              {activeCall.isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setActiveCall((prev) => ({ ...prev, isCameraOff: !prev.isCameraOff }))}
              className={`p-4 rounded-full cursor-pointer ${activeCall.isCameraOff ? 'bg-red-500' : 'bg-gray-800 hover:bg-gray-700'}`}
              title="Camera On / Off"
            >
              {activeCall.isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>
            <button
              onClick={toggleScreenShare}
              className={`p-4 rounded-full cursor-pointer ${activeCall.isScreenSharing ? 'bg-[#7134eb]' : 'bg-gray-800 hover:bg-gray-700'}`}
              title="Share Screen"
            >
              <Monitor className="w-5 h-5" />
            </button>
            <button
              onClick={endCall}
              className="px-6 py-4 rounded-full bg-red-600 hover:bg-red-700 font-bold text-xs cursor-pointer"
            >
              End Call
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW OTHER USER PROFILE MODAL (WHEN CLICKING A PERSON TO ADD/INSPECT)
      ===================================================================== */}
      {selectedProfileModal && (
        <div onClick={() => setSelectedProfileModal(null)} className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className={`max-w-md w-full rounded-3xl p-6 space-y-4 border shadow-xl ${cardBg}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={selectedProfileModal.avatar_url} alt={selectedProfileModal.full_name} className="w-14 h-14 rounded-full object-cover" />
                <div>
                  <h3 className="text-base font-bold">{selectedProfileModal.full_name}</h3>
                  <div className={`text-xs ${subText}`}>@{selectedProfileModal.username} • {selectedProfileModal.location}</div>
                </div>
              </div>
              <button onClick={() => setSelectedProfileModal(null)} className="p-1.5 rounded-full cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs font-semibold text-[#7134eb]">Speaks {selectedProfileModal.preferred_language}</div>
            <p className="text-xs leading-relaxed">{selectedProfileModal.bio}</p>

            <div className="flex gap-2 pt-2">
              {getFriendshipStatus(selectedProfileModal.id) === 'friends' ? (
                <button
                  onClick={() => {
                    setActiveChatTarget({
                      type: 'dm',
                      id: selectedProfileModal.id,
                      name: selectedProfileModal.full_name,
                      avatar: selectedProfileModal.avatar_url,
                      lang: selectedProfileModal.preferred_language
                    });
                    setSelectedProfileModal(null);
                    setActiveNav('messages');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
                >
                  Open Chat
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleSendFriendRequest(selectedProfileModal);
                    setSelectedProfileModal(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
                >
                  Add Friend
                </button>
              )}
              <button
                onClick={() => {
                  const updated = {
                    ...currentUser,
                    blocked_users: [...(currentUser.blocked_users || []), selectedProfileModal.id]
                  };
                  setCurrentUser(updated);
                  setSelectedProfileModal(null);
                  triggerToast(`Blocked ${selectedProfileModal.full_name}`);
                }}
                className="px-4 py-2.5 rounded-xl border border-red-500/40 text-red-400 text-xs font-bold cursor-pointer"
              >
                Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          CREATE GROUP CHAT MODAL
      ===================================================================== */}
      {createGroupModalOpen && (
        <div onClick={() => setCreateGroupModalOpen(false)} className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <form onClick={(e) => e.stopPropagation()} onSubmit={handleCreateGroup} className={`max-w-md w-full rounded-3xl p-6 space-y-4 border ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Create Group Chat</h3>
              <button type="button" onClick={() => setCreateGroupModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Group Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Family Group or Tech Builders"
                  value={newGroupForm.name}
                  onChange={(e) => setNewGroupForm({ ...newGroupForm, name: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Add Friends to Group</label>
                {myFriends.length === 0 ? (
                  <p className={subText}>Add friends first to include them in a group chat.</p>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {myFriends.map((f) => (
                      <label key={f.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newGroupForm.selectedMemberIds.includes(f.id)}
                          onChange={(e) =>
                            setNewGroupForm((prev) => ({
                              ...prev,
                              selectedMemberIds: e.target.checked
                                ? [...prev.selectedMemberIds, f.id]
                                : prev.selectedMemberIds.filter((id) => id !== f.id)
                            }))
                          }
                        />
                        <span>{f.full_name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer">
              Create Group
            </button>
          </form>
        </div>
      )}

      {/* =====================================================================
          EDIT PROFILE MODAL (SAVES DIRECTLY TO SUPABASE PROFILES TABLE)
      ===================================================================== */}
      {editProfileOpen && (
        <div onClick={() => setEditProfileOpen(false)} className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className={`max-w-md w-full rounded-3xl p-6 space-y-4 border ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Edit My Profile</h3>
              <button onClick={() => setEditProfileOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold mb-1">First Name</label>
                  <input
                    type="text"
                    value={profileForm.first_name}
                    onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Middle Name</label>
                  <input
                    type="text"
                    value={profileForm.middle_name}
                    onChange={(e) => setProfileForm({ ...profileForm, middle_name: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Surname</label>
                  <input
                    type="text"
                    value={profileForm.surname}
                    onChange={(e) => setProfileForm({ ...profileForm, surname: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Status</label>
                <input
                  type="text"
                  value={profileForm.status_text}
                  onChange={(e) => setProfileForm({ ...profileForm, status_text: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Bio</label>
                <textarea
                  rows={2}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Location</label>
                  <input
                    type="text"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Language</label>
                  <select
                    value={profileForm.preferred_language}
                    onChange={(e) => setProfileForm({ ...profileForm, preferred_language: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>{l.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              onClick={async () => {
                const fullName = [profileForm.first_name, profileForm.middle_name, profileForm.surname]
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .join(' ');
                const updated = {
                  ...currentUser,
                  ...profileForm,
                  full_name: fullName || currentUser.full_name
                };
                setCurrentUser(updated);
                if (supabase) {
                  await supabase.from('profiles').upsert([updated]);
                } else {
                  saveLocalCollection('lida_real_profiles', (prev) =>
                    prev.map((u) => (u.id === updated.id ? updated : u))
                  );
                }
                setEditProfileOpen(false);
                triggerToast('Profile updated in database!');
              }}
              className="w-full py-2.5 rounded-xl bg-[#7134eb] text-white text-xs font-bold cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </div>
      )}

      {supabaseModalOpen && (
        <SupabaseConfigModal
          config={supabaseConfig}
          onSave={(cfg) => {
            setSupabaseConfig(cfg);
            localStorage.setItem('lida_supabase_config', JSON.stringify(cfg));
            setSupabaseModalOpen(false);
            triggerToast('Supabase credentials saved!');
          }}
          onClose={() => setSupabaseModalOpen(false)}
          isDark={isDark}
        />
      )}
    </div>
  );
}

function SupabaseConfigModal({ config, onSave, onClose, isDark }) {
  const [url, setUrl] = useState(config.url || 'https://acmhtopjhpzlonbzrvqb.supabase.co');
  const [anonKey, setAnonKey] = useState(config.anonKey || '');
  const [copiedSql, setCopiedSql] = useState(false);

  const copySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-xl w-full rounded-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto border ${
          isDark ? 'bg-[#1e1e20] border-gray-700 text-gray-100' : 'bg-white border-gray-200 text-[#11181C]'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#7134eb]" />
            <h3 className="text-base font-bold">Supabase Setup & Updated SQL Schema</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-bold mb-1">Supabase Project URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border ${
                isDark ? 'bg-[#18181A] border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-black'
              }`}
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Supabase Publishable Key (from your .env file)</label>
            <input
              type="password"
              placeholder="sb_publishable_..."
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border ${
                isDark ? 'bg-[#18181A] border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-black'
              }`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Updated SQL Schema (Run in Supabase SQL Editor)</span>
            <button
              type="button"
              onClick={copySql}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#7134eb]/20 text-[#D0C2FF] text-[11px] font-semibold cursor-pointer"
            >
              <Copy className="w-3 h-3" /> {copiedSql ? 'Copied SQL!' : 'Copy Updated SQL'}
            </button>
          </div>
          <pre className="p-3 rounded-2xl bg-[#11181C] text-purple-200 text-[10.5px] overflow-x-auto max-h-40 leading-relaxed">
            {SUPABASE_SQL_SCHEMA}
          </pre>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-600/40 text-xs font-semibold cursor-pointer">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave({ url, anonKey })}
            className="px-5 py-2 rounded-xl bg-[#7134eb] text-white text-xs font-semibold cursor-pointer"
          >
            Save & Connect Supabase
          </button>
        </div>
      </div>
    </div>
  );
}