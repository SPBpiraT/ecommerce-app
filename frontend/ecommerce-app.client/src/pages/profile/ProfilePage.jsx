import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getUserProfile, updateUserProfile, uploadAvatar, getAvatarUrl } from '../../services/userService';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  const { logoutUser, updateUser } = useAuth();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const toInputDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toISOString().split('T')[0];
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getUserProfile();
        setProfile(data);
        setFormData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          age: data.age ?? '',
          birthdate: toInputDate(data.birthdate),
          city: data.city || '',
          bio: data.bio || '',
        });
      } catch (err) {
        setError(err.response?.data?.Message || 'Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setFormData({
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      age: profile.age ?? '',
      birthdate: toInputDate(profile.birthdate),
      city: profile.city || '',
      bio: profile.bio || '',
    });
    setIsEditing(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      firstName: formData.firstName.trim() || null,
      lastName: formData.lastName.trim() || null,
      age: formData.age !== '' ? Number(formData.age) : null,
      birthdate: formData.birthdate ? new Date(formData.birthdate).toISOString() : null,
      city: formData.city.trim() || null,
      bio: formData.bio.trim() || null,
    };

    try {
      await updateUserProfile(payload);
      setProfile((prev) => ({ ...prev, ...payload }));
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.Message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file format. Only JPG, PNG, and WEBP are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5 MB limit.');
      return;
    }

    setUploadingAvatar(true);
    setError('');

    try {
      const data = await uploadAvatar(file);
      setProfile((prev) => ({ ...prev, avatarUrl: data.avatarUrl }));
      updateUser({ avatarUrl: data.avatarUrl });
    } catch (err) {
      setError(err.response?.data?.Message || 'Failed to upload avatar.');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="my-12 text-center">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full mb-4"></div>
        <p className="text-slate-400 text-sm">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 gap-4">

        <div>
          <h1 className="text-3xl font-bold text-slate-100">Personal Account</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your profile settings and information.</p>
        </div>

        <button 
          type="button"
          onClick={() => (isEditing ? handleCancel() : setIsEditing(true))}
          className="px-5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-teal-500 text-sm font-semibold rounded-lg text-teal-400 transition-colors"
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>

      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm p-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="border-t border-slate-800 my-2"></div>

      <div className="py-6 flex flex-col md:flex-row gap-6 items-center">

        <div 
          onClick={() => !uploadingAvatar && fileInputRef.current?.click()}
          className="relative group w-24 h-24 rounded-full cursor-pointer"
        >
          {profile?.avatarUrl ? (
            <img 
              src={getAvatarUrl(profile.avatarUrl)} 
              alt="" 
              className="w-full h-full rounded-full border-2 border-slate-700"
            />
          ) : (
            <div className="w-full h-full bg-slate-950 border-2 border-dashed border-slate-800 rounded-full flex flex-col items-center justify-center text-slate-500">
              <span className="text-2xl">👤</span>
              <span className="text-[10px] mt-1 font-semibold uppercase text-slate-600">No Image</span>
            </div>
          )}

          <div className={`absolute inset-0 bg-slate-950/75 rounded-full flex items-center justify-center transition-opacity ${uploadingAvatar ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
            {uploadingAvatar ? (
              <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span className="text-2xl">📷</span>
            )}
          </div>

          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleAvatarChange}
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 w-full">
          <div className="space-y-1 bg-slate-950/40 border border-slate-800/60 p-4 rounded-lg">
            <span className="block text-xs font-semibold text-slate-500 uppercase">Username</span>
            <span className="block text-sm text-slate-300 font-medium">{profile?.username}</span>
          </div>

          <div className="space-y-1 bg-slate-950/40 border border-slate-800/60 p-4 rounded-lg">
            <span className="block text-xs font-semibold text-slate-500 uppercase">Email Address</span>
            <span className="block text-sm text-slate-300 font-medium truncate">{profile?.email}</span>
          </div>

          <div className="space-y-1 bg-slate-950/40 border border-slate-800/60 p-4 rounded-lg">
            <span className="block text-xs font-semibold text-slate-500 uppercase">Account Created</span>
            <span className="block text-sm text-slate-400 font-medium">{formatDate(profile?.created)}</span>
          </div>
        </div>

      </div>

      <div className="border-t border-slate-800 my-2"></div>

      <form onSubmit={handleSubmit}>

        <div className="py-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="space-y-2 bg-slate-950 border border-slate-800 p-4 rounded-lg">
            <label className="block text-xs font-semibold text-slate-500 uppercase">First Name</label>
            {isEditing ? (
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-teal-500 focus:outline-none px-3 text-sm text-slate-100 rounded-md"
              />
            ) : (
              <span className="block text-sm text-slate-200 font-medium">
                {profile?.firstName || <span className="text-slate-600 italic">Not specified</span>}
              </span>
            )}
          </div>

          <div className="space-y-2 bg-slate-950 border border-slate-800 p-4 rounded-lg">
            <label className="block text-xs font-semibold text-slate-500 uppercase">Last Name</label>
            {isEditing ? (
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-teal-500 focus:outline-none px-3 text-sm text-slate-100 rounded-md"
              />
            ) : (
              <span className="block text-sm text-slate-200 font-medium">
                {profile?.lastName || <span className="text-slate-600 italic">Not specified</span>}
              </span>
            )}
          </div>

          <div className="space-y-2 bg-slate-950 border border-slate-800 p-4 rounded-lg">
            <label className="block text-xs font-semibold text-slate-500 uppercase">Age</label>
            {isEditing ? (
              <input
                type="number"
                name="age"
                min="0"
                max="150"
                value={formData.age}
                onChange={handleChange}
                className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-teal-500 focus:outline-none px-3 text-sm text-slate-100 rounded-md"
              />
            ) : (
              <span className="block text-sm text-slate-200 font-medium">
                {profile?.age ?? <span className="text-slate-600 italic">Not specified</span>}
              </span>
            )}
          </div>

          <div className="space-y-2 bg-slate-950 border border-slate-800 p-4 rounded-lg">
            <label className="block text-xs font-semibold text-slate-500 uppercase">Birthdate</label>
            {isEditing ? (
              <input
                type="date"
                name="birthdate"
                value={formData.birthdate}
                onChange={handleChange}
                className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-teal-500 focus:outline-none px-3 text-sm text-slate-100 rounded-md"
              />
            ) : (
              <span className="block text-sm text-slate-200 font-medium">
                {formatDate(profile?.birthdate)}
              </span>
            )}
          </div>

          <div className="space-y-2 bg-slate-950 border border-slate-800 p-4 rounded-lg md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 uppercase">City</label>
            {isEditing ? (
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-teal-500 focus:outline-none px-3 text-sm text-slate-100 rounded-md"
              />
            ) : (
              <span className="block text-sm text-slate-200 font-medium">
                {profile?.city || <span className="text-slate-600 italic">Not specified</span>}
              </span>
            )}
          </div>

          <div className="space-y-2 bg-slate-950 border border-slate-800 p-4 rounded-lg md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 uppercase">Bio</label>
            {isEditing ? (
              <textarea
                name="bio"
                rows="3"
                value={formData.bio}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 focus:border-teal-500 focus:outline-none p-3 text-sm text-slate-100 rounded-md"
              />
            ) : (
              <span className="block text-sm text-slate-300 font-normal break-words">
                {profile?.bio || <span className="text-slate-600 italic">No bio provided yet.</span>}
              </span>
            )}
          </div>

        </div>

        {isEditing && (
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-teal-500 hover:bg-teal-400 disabled:bg-teal-800 text-slate-950 text-sm font-bold rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
        
      </form>

      <div className="border-t border-slate-800 mt-6 pt-6 flex justify-end">
        <button
          type="button"
          onClick={handleLogout}
          className="px-6 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/50 text-red-400 text-sm font-bold rounded-lg transition-colors"
        >
          Log Out
        </button>
      </div>

    </div>
  );
}