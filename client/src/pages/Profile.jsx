import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  User, 
  Edit, 
  Save, 
  Trophy, 
  Calendar, 
  Zap,
  Globe,
  Bell,
  Shield
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';

const Profile = () => {
  const { t, i18n } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.profile?.firstName || '',
    lastName: user?.profile?.lastName || '',
    bio: user?.profile?.bio || '',
    language: user?.preferences?.language || 'en',
    notifications: user?.preferences?.notifications || true
  });

  const handleSave = () => {
    // In a real app, this would make an API call
    updateUser({
      profile: {
        ...user.profile,
        firstName: formData.firstName,
        lastName: formData.lastName,
        bio: formData.bio
      },
      preferences: {
        ...user.preferences,
        language: formData.language,
        notifications: formData.notifications
      }
    });

    // Update language
    if (formData.language !== i18n.language) {
      i18n.changeLanguage(formData.language);
    }

    setIsEditing(false);
    toast.success('Profile updated successfully!');
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.profile?.firstName || '',
      lastName: user?.profile?.lastName || '',
      bio: user?.profile?.bio || '',
      language: user?.preferences?.language || 'en',
      notifications: user?.preferences?.notifications || true
    });
    setIsEditing(false);
  };

  const stats = [
    {
      label: 'Sessions Completed',
      value: user?.stats?.sessionsCompleted || 0,
      icon: Trophy,
      color: 'text-primary-600'
    },
    {
      label: 'Total Points',
      value: user?.profile?.totalPoints || 0,
      icon: Zap,
      color: 'text-success-600'
    },
    {
      label: 'Current Level',
      value: user?.profile?.level || 1,
      icon: Trophy,
      color: 'text-warning-600'
    },
    {
      label: 'Streak Days',
      value: user?.profile?.streakDays || 0,
      icon: Calendar,
      color: 'text-purple-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Profile Header */}
        <div className="card p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-3xl font-bold text-primary-600">
                  {user?.username?.charAt(0).toUpperCase()}
                </span>
              </div>
              
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {user?.profile?.firstName && user?.profile?.lastName
                    ? `${user.profile.firstName} ${user.profile.lastName}`
                    : user?.username
                  }
                </h1>
                <p className="text-gray-600 mb-2">@{user?.username}</p>
                <p className="text-gray-600">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`btn ${isEditing ? 'btn-secondary' : 'btn-primary'} flex items-center space-x-2`}
            >
              <Edit size={18} />
              <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
            </button>
          </div>

          {user?.profile?.bio && (
            <p className="text-gray-700 leading-relaxed">
              {user.profile.bio}
            </p>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Edit Form */}
            {isEditing && (
              <div className="card p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Edit Profile</h2>
                
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        className="input"
                        placeholder="Enter your first name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        className="input"
                        placeholder="Enter your last name"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bio
                    </label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      className="input h-24 resize-none"
                      placeholder="Tell us about yourself..."
                      maxLength={200}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.bio.length}/200 characters
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Language
                      </label>
                      <select
                        value={formData.language}
                        onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                        className="input"
                      >
                        <option value="en">English</option>
                        <option value="es">Español</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notifications
                      </label>
                      <div className="flex items-center space-x-3 mt-3">
                        <input
                          type="checkbox"
                          checked={formData.notifications}
                          onChange={(e) => setFormData({ ...formData, notifications: e.target.checked })}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-700">Enable notifications</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
                  <button onClick={handleCancel} className="btn-secondary">
                    Cancel
                  </button>
                  <button onClick={handleSave} className="btn-primary flex items-center space-x-2">
                    <Save size={18} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            )}

            {/* Learning Stats */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Learning Statistics</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                      <stat.icon className={stat.color} size={24} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">
                        {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
                      </p>
                      <p className="text-sm text-gray-600">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Achievements */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Achievements</h2>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-success-50 rounded-lg">
                  <Trophy className="text-success-600" size={20} />
                  <div>
                    <p className="font-medium text-success-900">Welcome to 50cube!</p>
                    <p className="text-sm text-success-700">Account created</p>
                  </div>
                </div>

                {user?.stats?.sessionsCompleted > 0 && (
                  <div className="flex items-center space-x-3 p-3 bg-primary-50 rounded-lg">
                    <Zap className="text-primary-600" size={20} />
                    <div>
                      <p className="font-medium text-primary-900">First Session Complete</p>
                      <p className="text-sm text-primary-700">Completed your first learning session</p>
                    </div>
                  </div>
                )}

                {user?.stats?.sessionsCompleted >= 5 && (
                  <div className="flex items-center space-x-3 p-3 bg-warning-50 rounded-lg">
                    <Calendar className="text-warning-600" size={20} />
                    <div>
                      <p className="font-medium text-warning-900">Getting Started</p>
                      <p className="text-sm text-warning-700">Completed 5 learning sessions</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Account Settings */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Settings</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3">
                    <Globe className="text-gray-400" size={18} />
                    <span className="text-sm text-gray-700">Language</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {user?.preferences?.language === 'es' ? 'Español' : 'English'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3">
                    <Bell className="text-gray-400" size={18} />
                    <span className="text-sm text-gray-700">Notifications</span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${
                    user?.preferences?.notifications ? 'bg-success-500' : 'bg-gray-300'
                  }`}></div>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3">
                    <Shield className="text-gray-400" size={18} />
                    <span className="text-sm text-gray-700">Privacy</span>
                  </div>
                  <span className="text-xs text-gray-500">Public</span>
                </div>
              </div>
            </div>

            {/* Progress Overview */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Overview</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Level Progress</span>
                    <span className="font-medium">
                      {user?.profile?.level || 1}/10
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${((user?.profile?.level || 1) / 10) * 100}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Weekly Goal</span>
                    <span className="font-medium">0/7 sessions</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-success-600 h-2 rounded-full" style={{ width: '0%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;