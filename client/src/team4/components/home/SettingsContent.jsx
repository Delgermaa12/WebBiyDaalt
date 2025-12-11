import React, { useState, useEffect } from 'react';
import { Upload, Eye, EyeOff, Save } from 'lucide-react';

const BASE_URL = 'https://todu.mn/bs/lms/v1';

export default function SettingsContent() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [userData, setUserData] = useState({
    first_name: 'Uuganaa',
    last_name: '',
    phone: '',
    organization_name: '',
    registration_no: '',
    address_description: '',
    building: '',
    door: '',
    quarter: '',
    city_id: '',
    district_id: '',
    section_id: '',
    zip: '',
    web: '',
    x: '',
    y: '',
    current_user: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const token = 'mjdDgHtrHOXrPc6dimnxQQ';

  const fetchWithAuth = async (url, options = {}) => {
    const token =
      localStorage.getItem('access_token') || localStorage.getItem('authToken');
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    return handleResponse(response);
  };
  const handleResponse = async response => {
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(
        error.message || `HTTP error! status: ${response.status}`
      );
    }
    return response.json();
  };

  const handleUserDataChange = (field, value) => {
    setUserData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetchWithAuth(`${BASE_URL}/users/me`, {
        method: 'PUT',
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        const errorData = await response.json();
        setMessage({
          type: 'error',
          text: errorData.message || 'Failed to update profile',
        });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error updating profile' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    setLoading(true);
    setMessage('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      setLoading(false);
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({
        type: 'error',
        text: 'Password must be at least 6 characters',
      });
      setLoading(false);
      return;
    }

    try {
      const response = await fetchWithAuth(`${BASE_URL}/users/me/password`, {
        method: 'PUT',
        body: JSON.stringify({
          current_user: 'b232270004',
          new_password: passwordData.newPassword,
          password: passwordData.currentPassword,
        }),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      } else {
        const errorData = await response.json();
        setMessage({
          type: 'error',
          text: errorData.message || 'Failed to change password',
        });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error changing password' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async e => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be under 1MB' });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${BASE_URL}/users/me/photo`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Photo uploaded successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to upload photo' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error uploading photo' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className='text-2xl font-bold text-gray-800 mb-8'>
        Account Settings
      </h2>

      {message && (
        <div
          className={`fixed top-0 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}>
          {message.text}
        </div>
      )}

      <div className='space-y-8'>
        {/* Profile Photo Section */}
        <div className='bg-white rounded-xl p-6 shadow-sm'>
          <h3 className='text-lg font-semibold text-gray-800 mb-4'>
            Profile Photo
          </h3>
          <div className='relative w-48 h-48 mx-auto mb-4'>
            <img
              src='/team4/student/uploadPhoto.png'
              alt='Profile'
              className='w-full h-full object-cover rounded'
            />
            <label className='absolute bottom-0 left-0 right-0 bg-gray-800 bg-opacity-75 text-white py-2 flex items-center justify-center gap-2 hover:bg-opacity-90 cursor-pointer'>
              <Upload size={16} />
              <span className='text-sm'>Upload Photo</span>
              <input
                type='file'
                accept='image/*'
                onChange={handlePhotoUpload}
                disabled={loading}
                className='hidden'
              />
            </label>
          </div>
          <p className='text-center text-sm text-gray-500'>
            Image size should be under 1MB and image ratio needs to be 1:1
          </p>
        </div>

        {/* Personal Information Section */}
        <div className='bg-white rounded-xl p-6 shadow-sm'>
          <h3 className='text-lg font-semibold text-gray-800 mb-6'>
            Personal Information
          </h3>
          <div className='grid grid-cols-2 gap-6'>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                First Name
              </label>
              <input
                type='text'
                value={userData.first_name}
                onChange={e =>
                  handleUserDataChange('first_name', e.target.value)
                }
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Last Name
              </label>
              <input
                type='text'
                value={userData.last_name}
                onChange={e =>
                  handleUserDataChange('last_name', e.target.value)
                }
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>Phone</label>
              <input
                type='tel'
                value={userData.phone}
                onChange={e => handleUserDataChange('phone', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Registration No
              </label>
              <input
                type='text'
                value={userData.registration_no}
                onChange={e =>
                  handleUserDataChange('registration_no', e.target.value)
                }
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div className='col-span-2'>
              <label className='block text-sm text-gray-700 mb-2'>
                Organization Name
              </label>
              <input
                type='text'
                value={userData.organization_name}
                onChange={e =>
                  handleUserDataChange('organization_name', e.target.value)
                }
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div className='col-span-2'>
              <label className='block text-sm text-gray-700 mb-2'>
                Website
              </label>
              <input
                type='url'
                value={userData.web}
                onChange={e => handleUserDataChange('web', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
          </div>
        </div>

        {/* Address Section */}
        <div className='bg-white rounded-xl p-6 shadow-sm'>
          <h3 className='text-lg font-semibold text-gray-800 mb-6'>Address</h3>
          <div className='grid grid-cols-2 gap-6'>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                City ID
              </label>
              <input
                type='text'
                value={userData.city_id}
                onChange={e => handleUserDataChange('city_id', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                District ID
              </label>
              <input
                type='text'
                value={userData.district_id}
                onChange={e =>
                  handleUserDataChange('district_id', e.target.value)
                }
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Section ID
              </label>
              <input
                type='text'
                value={userData.section_id}
                onChange={e =>
                  handleUserDataChange('section_id', e.target.value)
                }
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Building
              </label>
              <input
                type='text'
                value={userData.building}
                onChange={e => handleUserDataChange('building', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>Door</label>
              <input
                type='text'
                value={userData.door}
                onChange={e => handleUserDataChange('door', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Quarter
              </label>
              <input
                type='text'
                value={userData.quarter}
                onChange={e => handleUserDataChange('quarter', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Zip Code
              </label>
              <input
                type='text'
                value={userData.zip}
                onChange={e => handleUserDataChange('zip', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div className='col-span-2'>
              <label className='block text-sm text-gray-700 mb-2'>
                Address Description
              </label>
              <textarea
                value={userData.address_description}
                onChange={e =>
                  handleUserDataChange('address_description', e.target.value)
                }
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
                rows='3'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                X Coordinate
              </label>
              <input
                type='text'
                value={userData.x}
                onChange={e => handleUserDataChange('x', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Y Coordinate
              </label>
              <input
                type='text'
                value={userData.y}
                onChange={e => handleUserDataChange('y', e.target.value)}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />
            </div>
          </div>
          <button
            onClick={handleSaveProfile}
            disabled={loading}
            className='w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 disabled:bg-gray-400 transition-colors font-medium mt-6 flex items-center justify-center gap-2'>
            <Save size={20} />
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </div>

        {/* Change Password Section */}
        <div className='bg-white rounded-xl p-6 shadow-sm'>
          <h3 className='text-lg font-semibold text-gray-800 mb-6'>
            Change Password
          </h3>

          <div className='space-y-4'>
            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Current Password
              </label>
              <div className='relative'>
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={passwordData.currentPassword}
                  onChange={e =>
                    setPasswordData({
                      ...passwordData,
                      currentPassword: e.target.value,
                    })
                  }
                  placeholder='Enter your current password'
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg'
                />
                <button
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400'>
                  {showCurrentPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                New Password
              </label>
              <div className='relative'>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={passwordData.newPassword}
                  onChange={e =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    })
                  }
                  placeholder='Enter new password'
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg'
                />
                <button
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400'>
                  {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <label className='block text-sm text-gray-700 mb-2'>
                Confirm Password
              </label>
              <div className='relative'>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={passwordData.confirmPassword}
                  onChange={e =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder='Confirm new password'
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg'
                />
                <button
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400'>
                  {showConfirmPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            <button
              onClick={handlePasswordChange}
              disabled={loading}
              className='w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 disabled:bg-gray-400 transition-colors font-medium mt-6'>
              {loading ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
