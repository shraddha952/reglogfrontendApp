
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  UserRound,
  Mail,
  AtSign,
  Phone,
  Pencil,
  Save,
  X,
  LoaderCircle
} from 'lucide-react';

import './Profile.css';

const API_URL = 'https://reglogbackendapp.onrender.com/api/user/profile';

function Profile({ onBack }) {

  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    username: '',
    phoneNumber: ''
  });

  const [editData, setEditData] = useState({
    fullName: '',
    username: '',
    phoneNumber: ''
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // FETCH PROFILE
  const fetchProfile = async () => {

    const token = localStorage.getItem('token');

    try {
      setLoading(true);
      setError('');

      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        throw new Error('Unable to load profile.');
      }

      const data = await response.json();

      setProfile(data);

      setEditData({
        fullName: data.fullName || '',
        username: data.username || '',
        phoneNumber: data.phoneNumber || ''
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // HANDLE INPUT
  const handleChange = (event) => {

    const { name, value } = event.target;

    setEditData(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // EDIT PROFILE
  const handleEdit = () => {

    setEditData({
      fullName: profile.fullName || '',
      username: profile.username || '',
      phoneNumber: profile.phoneNumber || ''
    });

    setMessage('');
    setError('');
    setEditing(true);
  };

  // CANCEL EDIT
  const handleCancel = () => {

    setEditData({
      fullName: profile.fullName || '',
      username: profile.username || '',
      phoneNumber: profile.phoneNumber || ''
    });

    setEditing(false);
    setMessage('');
    setError('');
  };

  // SAVE PROFILE
  const handleSave = async (event) => {

    event.preventDefault();

    if (!editData.fullName.trim() || !editData.username.trim()) {
      setError('Please fill all required fields.');
      return;
    }

    const phone = editData.phoneNumber.trim();

    if (phone && !/^[0-9]{10}$/.test(phone)) {
      setError('Phone number must contain exactly 10 digits.');
      return;
    }

    const token = localStorage.getItem('token');

    try {
      setSaving(true);
      setError('');
      setMessage('');

      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: editData.fullName.trim(),
          username: editData.username.trim(),
          phoneNumber: phone
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.detail ||
          data.error ||
          'Unable to update profile.'
        );
      }

      setProfile(data);

      setEditData({
        fullName: data.fullName || '',
        username: data.username || '',
        phoneNumber: data.phoneNumber || ''
      });

      setEditing(false);
      setMessage('Profile updated successfully!');

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <p className="profile-status">
          Loading your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="profile-container">

      <div className="profile-header">

        <button
          className="profile-back"
          onClick={onBack}
          type="button"
        >
          <ArrowLeft size={19} />
          Back to Home
        </button>

        <p className="profile-eyebrow">YOUR ACCOUNT</p>

        <h2>My Profile</h2>

        <p className="profile-subtitle">
          Manage your personal information.
        </p>

      </div>

      {error && (
        <div className="profile-error">
          {error}
        </div>
      )}

      {message && (
        <div className="profile-success">
          {message}
        </div>
      )}

      {!error || profile.email ? (

        <div className="profile-card">

          <div className="profile-avatar">
            <UserRound size={38} />
          </div>

          <div className="profile-name">
            <h3>{profile.fullName || 'Your Name'}</h3>
            <p>{profile.email}</p>
          </div>

          <div className="profile-divider"></div>

          <form onSubmit={handleSave}>

            {/* FULL NAME */}
            <div className="profile-field">

              <label>Full Name</label>

              <div className="profile-input-wrap">
                <UserRound size={18} />

                <input
                  type="text"
                  name="fullName"
                  value={
                    editing
                      ? editData.fullName
                      : profile.fullName || ''
                  }
                  onChange={handleChange}
                  readOnly={!editing}
                  required
                />
              </div>

            </div>

            {/* EMAIL */}
            <div className="profile-field">

              <label>Email Address</label>

              <div className="profile-input-wrap">
                <Mail size={18} />

                <input
                  type="email"
                  value={profile.email || ''}
                  readOnly
                />
              </div>

              <small>Email cannot be changed here.</small>

            </div>

            {/* USERNAME */}
            <div className="profile-field">

              <label>Username</label>

              <div className="profile-input-wrap">
                <AtSign size={18} />

                <input
                  type="text"
                  name="username"
                  value={
                    editing
                      ? editData.username
                      : profile.username || ''
                  }
                  onChange={handleChange}
                  readOnly={!editing}
                  required
                />
              </div>

            </div>

            {/* PHONE NUMBER */}
            <div className="profile-field">

              <label>Phone Number</label>

              <div className="profile-input-wrap">
                <Phone size={18} />

                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="Enter 10-digit mobile number"
                  value={
                    editing
                      ? editData.phoneNumber
                      : profile.phoneNumber || ''
                  }
                  onChange={(event) => {
                    const value = event.target.value;

                    if (/^[0-9]{0,10}$/.test(value)) {
                      handleChange(event);
                    }
                  }}
                  readOnly={!editing}
                  maxLength={10}
                  inputMode="numeric"
                />
              </div>

              <small>
                {editing
                  ? 'Enter your 10-digit mobile number. Optional.'
                  : profile.phoneNumber
                    ? 'Your registered mobile number.'
                    : 'No phone number added yet.'}
              </small>

            </div>

            {/* BUTTONS */}
            {!editing ? (

              <button
                type="button"
                className="profile-edit-btn"
                onClick={handleEdit}
              >
                <Pencil size={17} />
                Edit Profile
              </button>

            ) : (

              <div className="profile-actions">

                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? <LoaderCircle size={17} />
                    : <Save size={17} />}

                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  <X size={17} />
                  Cancel
                </button>

              </div>

            )}

          </form>

        </div>

      ) : null}

    </div>
  );
}

export default Profile;
