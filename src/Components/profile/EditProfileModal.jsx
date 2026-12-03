
import { X, UserRound, Save } from 'lucide-react';

import { SUPPORTED_LANGUAGES } from '../../config/constants.js';

import './EditProfileModal.css';

export default function EditProfileModal({
  theme,
  profileForm,
  setProfileForm,
  onSave,
  onClose
}) {

  const { cardBg, inputBg, isDark } = theme;

  const update = (key) => (e) => {
    setProfileForm({
      ...profileForm,
      [key]: e.target.value
    });
  };

  return (

    <div
      className="edit-profile-overlay"
      onClick={onClose}
    >

      <div
        className={`edit-profile-modal ${isDark ? 'dark-mode' : 'light-mode'}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
      >

        {/* MODAL HEADER */}

        <div className="edit-profile-header">

          <div className="edit-profile-heading">

            <div className="edit-profile-heading-icon">
              <UserRound size={20} />
            </div>

            <div>
              <h2 id="edit-profile-title">
                Edit My Profile
              </h2>

              <p>
                Update your personal information
              </p>
            </div>

          </div>


          <button
            type="button"
            onClick={onClose}
            className="edit-profile-close"
            aria-label="Close edit profile"
          >
            <X size={19} />
          </button>

        </div>


        {/* MODAL BODY */}

        <div className="edit-profile-body">

          {/* NAME SECTION */}

          <div className="edit-profile-section">

            <h3 className="edit-profile-section-title">
              Personal Information
            </h3>

            <div className="edit-profile-name-grid">

              <div className="edit-profile-field">
                <label>First Name</label>

                <input
                  type="text"
                  value={profileForm.first_name}
                  onChange={update('first_name')}
                  placeholder="First name"
                  className={inputBg}
                />
              </div>


              <div className="edit-profile-field">
                <label>Middle Name</label>

                <input
                  type="text"
                  value={profileForm.middle_name}
                  onChange={update('middle_name')}
                  placeholder="Middle name"
                  className={inputBg}
                />
              </div>


              <div className="edit-profile-field">
                <label>Surname</label>

                <input
                  type="text"
                  value={profileForm.surname}
                  onChange={update('surname')}
                  placeholder="Surname"
                  className={inputBg}
                />
              </div>

            </div>

          </div>


          {/* STATUS SECTION */}

          <div className="edit-profile-section">

            <h3 className="edit-profile-section-title">
              About You
            </h3>

            <div className="edit-profile-field">

              <label>Status</label>

              <input
                type="text"
                value={profileForm.status_text}
                onChange={update('status_text')}
                placeholder="What's on your mind?"
                className={inputBg}
              />

            </div>


            <div className="edit-profile-field">

              <label>Bio</label>

              <textarea
                rows={4}
                value={profileForm.bio}
                onChange={update('bio')}
                placeholder="Tell people a little about yourself..."
                className={inputBg}
              />

              <span className="edit-profile-hint">
                Introduce yourself to the LIDA community.
              </span>

            </div>

          </div>


          {/* LOCATION AND LANGUAGE */}

          <div className="edit-profile-section">

            <h3 className="edit-profile-section-title">
              Location & Language
            </h3>

            <div className="edit-profile-location-grid">

              <div className="edit-profile-field">

                <label>Location</label>

                <input
                  type="text"
                  value={profileForm.location}
                  onChange={update('location')}
                  placeholder="Your location"
                  className={inputBg}
                />

              </div>


              <div className="edit-profile-field">

                <label>Preferred Language</label>

                <select
                  value={profileForm.preferred_language}
                  onChange={update('preferred_language')}
                  className={inputBg}
                >

                  {SUPPORTED_LANGUAGES.map((language) => (
                    <option
                      key={language.code}
                      value={language.code}
                    >
                      {language.label}
                    </option>
                  ))}

                </select>

              </div>

            </div>

          </div>

        </div>


        {/* MODAL FOOTER */}

        <div className="edit-profile-footer">

          <button
            type="button"
            onClick={onClose}
            className="edit-profile-cancel"
          >
            Cancel
          </button>


          <button
            type="button"
            onClick={onSave}
            className="edit-profile-save"
          >
            <Save size={16} />
            Save Profile
          </button>

        </div>

      </div>

    </div>

  );

}
