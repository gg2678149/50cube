import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Play, 
  Trophy, 
  Clock, 
  TrendingUp, 
  BookOpen, 
  Target,
  Calendar,
  Award,
  Zap
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useWalletStore } from '../stores/walletStore';
import axios from 'axios';

const Dashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { balance, fetchBalance } = useWalletStore();
  const [recentSessions, setRecentSessions] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        await fetchBalance();
        
        // Fetch recent topics for quick access
        const topicsResponse = await axios.get('/topics?limit=3');
        setTopics(topicsResponse.data.topics);
        
        setLoading(false);
      } catch (error) {
        console.error('Dashboard data fetch error:', error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const quickStats = [
    {
      label: 'Sessions Completed',
      value: user?.stats?.sessionsCompleted || 0,
      icon: Play,
      color: 'text-primary-600',
      bgColor: 'bg-primary-100'
    },
    {
      label: 'Total Points',
      value: user?.profile?.totalPoints || 0,
      icon: Trophy,
      color: 'text-success-600',
      bgColor: 'bg-success-100'
    },
    {
      label: 'Current Level',
      value: user?.profile?.level || 1,
      icon: TrendingUp,
      color: 'text-warning-600',
      bgColor: 'bg-warning-100'
    },
    {
      label: 'Streak Days',
      value: user?.profile?.streakDays || 0,
      icon: Zap,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.profile?.firstName || user?.username}! 👋
          </h1>
          <p className="text-xl text-gray-600">
            Ready to continue your learning journey?
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {quickStats.map((stat, index) => (
            <div key={index} className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <stat.icon className={stat.color} size={24} />
                </div>
                <span className="text-2xl font-bold text-gray-900">
                  {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
                </span>
              </div>
              <p className="text-sm text-gray-600 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Start */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Start</h2>
              
              {topics.length > 0 ? (
                <div className="space-y-3">
                  {topics.slice(0, 3).map((topic) => (
                    <Link
                      key={topic.slug}
                      to={`/play/${topic.slug}`}
                      className="flex items-center justify-between p-4 bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors group"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                          <BookOpen className="text-primary-600" size={20} />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900 group-hover:text-primary-600">
                            {topic.title}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {topic.difficulty} • {topic.estimatedDuration} min
                          </p>
                        </div>
                      </div>
                      <Play className="text-gray-400 group-hover:text-primary-600" size={20} />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="text-gray-400 mx-auto mb-4" size={48} />
                  <p className="text-gray-600 mb-4">No topics available yet</p>
                  <Link to="/topics" className="btn-primary">
                    Browse All Topics
                  </Link>
                </div>
              )}
              
              <div className="mt-6 pt-4 border-t border-gray-200">
                <Link 
                  to="/topics" 
                  className="btn-secondary w-full flex items-center justify-center space-x-2"
                >
                  <BookOpen size={20} />
                  <span>Browse All Topics</span>
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
              
              {recentSessions.length > 0 ? (
                <div className="space-y-3">
                  {recentSessions.map((session, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                          <Trophy className="text-success-600" size={16} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{session.topic}</p>
                          <p className="text-sm text-gray-600">{session.score} points</p>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">{session.date}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="mx-auto mb-2" size={32} />
                  <p>No recent activity</p>
                  <p className="text-sm">Complete a session to see your progress here</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Wallet Summary */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Wallet</h3>
                <Link to="/wallet" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  View Details
                </Link>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Available</span>
                  <span className="font-semibold text-success-600">
                    {balance.available.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Pending</span>
                  <span className="font-semibold text-warning-600">
                    {balance.pending.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="font-medium text-gray-900">Total</span>
                  <span className="font-bold text-primary-600">
                    {balance.total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Learning Goals */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Goal</h3>
              
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 relative">
                  <div className="w-full h-full bg-gray-200 rounded-full"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">0/1</div>
                      <div className="text-xs text-gray-600">Sessions</div>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mb-4">
                  Complete 1 session today to maintain your streak!
                </p>
                
                <Link to="/topics" className="btn-primary w-full">
                  Start Learning
                </Link>
              </div>
            </div>

            {/* Achievements */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Achievements</h3>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-success-50 rounded-lg">
                  <Award className="text-success-600" size={20} />
                  <div>
                    <p className="text-sm font-medium text-success-900">Welcome!</p>
                    <p className="text-xs text-success-700">Account created</p>
                  </div>
                </div>
                
                {user?.stats?.sessionsCompleted > 0 && (
                  <div className="flex items-center space-x-3 p-3 bg-primary-50 rounded-lg">
                    <Play className="text-primary-600" size={20} />
                    <div>
                      <p className="text-sm font-medium text-primary-900">First Session</p>
                      <p className="text-xs text-primary-700">Completed your first learning session</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;