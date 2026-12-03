
import { useRef } from 'react';
import {
  Edit3,
  LogOut,
  Users,
  FileText,
  MapPin,
  Camera
} from 'lucide-react';

import './ProfileView.css';

export default function ProfileView({
  theme,
  currentUser,
  friendsCount,
  postsCount,
  onEdit,
  onLogout,
  onAvatarUpload,
  avatarUploading,
  onCoverUpload,
  coverUploading
}) {
  const { isDark } = theme;

  const fileInputRef = useRef(null);
  const coverInputRef = useRef(null);

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (file && onAvatarUpload) {
      onAvatarUpload(file);
    }

    event.target.value = '';
  }

  function handleCoverChange(event) {
    const file = event.target.files?.[0];

    if (file && onCoverUpload) {
      onCoverUpload(file);
    }

    event.target.value = '';
  }

  return (
    <div className={`profile-view ${isDark ? 'dark-mode' : 'light-mode'}`}>

      {/* PROFILE COVER */}
      <div
        className="profile-cover"
        style={
          currentUser.cover_url
            ? {
                backgroundImage: `url("${currentUser.cover_url}")`
              }
            : {}
        }
      >
        <div className="profile-cover-overlay"></div>

        <span className="profile-cover-label">
          LIDA MEMBER
        </span>

        {/* HIDDEN COVER INPUT */}
        <input
          ref={coverInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleCoverChange}
          className="profile-avatar-file-input"
          aria-label="Choose cover photo"
        />

        {/* COVER PHOTO BUTTON */}
        <button
          type="button"
          className="profile-cover-upload-btn"
          onClick={() => coverInputRef.current?.click()}
          disabled={coverUploading}
          title="Change cover photo"
          aria-label="Change cover photo"
        >
          <Camera size={16} />
          <span>
            {coverUploading ? 'Uploading...' : 'Edit cover photo'}
          </span>
        </button>
      </div>

      {/* PROFILE CONTENT */}
      <div className="profile-content">

        {/* PROFILE TOP SECTION */}
        <div className="profile-top">

          {/* PROFILE PICTURE */}
          <div className="profile-avatar-wrapper">

            {currentUser.avatar_url ? (
              <img
                src={currentUser.avatar_url}
                alt={currentUser.full_name || 'Profile picture'}
                className="profile-avatar"
              />
            ) : (
              <div className="profile-avatar profile-avatar-fallback">
                {currentUser.full_name?.charAt(0)?.toUpperCase() || 'L'}
              </div>
            )}

            <span className="profile-online-indicator"></span>

            {/* HIDDEN PROFILE IMAGE INPUT */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="profile-avatar-file-input"
              aria-label="Choose profile picture"
            />

            {/* PROFILE PICTURE CAMERA BUTTON */}
            <button
              type="button"
              className="profile-avatar-upload-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
              title="Change profile picture"
              aria-label="Change profile picture"
            >
              {avatarUploading ? (
                <span className="profile-avatar-upload-loading">
                  ...
                </span>
              ) : (
                <Camera size={17} />
              )}
            </button>

          </div>

          {/* PROFILE ACTIONS */}
          <div className="profile-actions">

            <button
              type="button"
              onClick={onEdit}
              className="profile-edit-btn"
            >
              <Edit3 size={16} />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="profile-logout-btn"
            >
              <LogOut size={16} />
              <span>Log out</span>
            </button>

          </div>
        </div>

        {/* PROFILE INFORMATION */}
        <div className="profile-information">

          <div className="profile-name-row">
            <h1 className="profile-name">
              {currentUser.full_name}
            </h1>

            {currentUser.preferred_language && (
              <span className="profile-language">
                Speaks {currentUser.preferred_language}
              </span>
            )}
          </div>

          {/* USER DETAILS */}
          <div className="profile-details">

            <span className="profile-username">
              @{currentUser.username}
            </span>

            {currentUser.email && (
              <span className="profile-detail-item">
                {currentUser.email}
              </span>
            )}

            {currentUser.phone && (
              <span className="profile-detail-item">
                {currentUser.phone}
              </span>
            )}

            {currentUser.show_location && currentUser.location && (
              <span className="profile-detail-item">
                <MapPin size={13} />
                {currentUser.location}
              </span>
            )}

          </div>

          {/* STATUS */}
          {currentUser.status_text && (
            <div className="profile-status">
              <span className="profile-status-dot"></span>
              {currentUser.status_text}
            </div>
          )}

          {/* BIO */}
          {currentUser.bio && (
            <p className="profile-bio">
              {currentUser.bio}
            </p>
          )}

        </div>

        {/* PROFILE STATISTICS */}
        <div className="profile-statistics">

          <div className="profile-stat">
            <div className="profile-stat-icon">
              <Users size={18} />
            </div>

            <div className="profile-stat-info">
              <strong>{friendsCount}</strong>
              <span>Friends</span>
            </div>
          </div>

          <div className="profile-stat">
            <div className="profile-stat-icon">
              <FileText size={18} />
            </div>

            <div className="profile-stat-info">
              <strong>{postsCount}</strong>
              <span>My Posts</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
