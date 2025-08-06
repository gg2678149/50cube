import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Wallet as WalletIcon, 
  Clock, 
  TrendingUp, 
  Calendar,
  DollarSign,
  Award,
  History,
  Info
} from 'lucide-react';
import { useWalletStore } from '../stores/walletStore';

const Wallet = () => {
  const { t } = useTranslation();
  const {
    balance,
    transactions,
    pendingTransactions,
    stats,
    loading,
    fetchBalance,
    fetchHistory,
    fetchPending,
    fetchStats,
    refreshWallet
  } = useWalletStore();

  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    refreshWallet();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getDaysRemaining = (maturesAt) => {
    const now = new Date();
    const maturesDate = new Date(maturesAt);
    const diffTime = Math.abs(maturesDate - now);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-warning',
      matured: 'badge-success',
      available: 'badge-primary'
    };
    return badges[status] || 'badge-secondary';
  };

  const getTransactionIcon = (type) => {
    const icons = {
      earned: TrendingUp,
      bonus: Award,
      spent: DollarSign,
      matured: Clock
    };
    return icons[type] || DollarSign;
  };

  if (loading && !balance.total) {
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
        {/* Header */}
        <div className="flex items-center space-x-3 mb-8">
          <WalletIcon className="text-primary-600" size={32} />
          <h1 className="text-3xl font-bold text-gray-900">
            {t('wallet.balance')}
          </h1>
        </div>

        {/* Balance Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card p-6 gradient-primary text-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-100">{t('wallet.total')}</span>
              <WalletIcon size={20} />
            </div>
            <p className="text-3xl font-bold">{balance.total.toLocaleString()}</p>
            <p className="text-blue-100 text-sm mt-1">Credits</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">{t('wallet.available')}</span>
              <div className="w-3 h-3 bg-success-500 rounded-full"></div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{balance.available.toLocaleString()}</p>
            <p className="text-success-600 text-sm mt-1">Ready to use</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">{t('wallet.pending')}</span>
              <div className="w-3 h-3 bg-warning-500 rounded-full"></div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{balance.pending.toLocaleString()}</p>
            <p className="text-warning-600 text-sm mt-1">Maturing</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">{t('wallet.matured')}</span>
              <div className="w-3 h-3 bg-primary-500 rounded-full"></div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{balance.matured.toLocaleString()}</p>
            <p className="text-primary-600 text-sm mt-1">From pending</p>
          </div>
        </div>

        {/* Maturation Info */}
        <div className="card p-6 mb-8 bg-blue-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <Info className="text-blue-600 mt-1" size={20} />
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">How Credit Maturation Works</h3>
              <p className="text-blue-800 text-sm leading-relaxed">
                Credits earned from sessions are pending for 45 days before becoming available. 
                This system encourages consistent learning and provides long-term rewards. 
                Bonus credits are awarded at 69 and 690 completed sessions!
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="card">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', label: 'Overview', icon: TrendingUp },
                { id: 'pending', label: 'Pending Credits', icon: Clock },
                { id: 'history', label: 'Transaction History', icon: History }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Total Earned</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.totalEarned?.toLocaleString() || 0}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Average Session</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.averageSessionPoints || 0}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Best Session</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.bestSession || 0}
                    </p>
                  </div>
                </div>

                {/* Milestones */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Milestone Bonuses</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className={`p-4 rounded-lg border-2 ${
                      stats.usage69Triggered 
                        ? 'border-success-200 bg-success-50' 
                        : 'border-gray-200 bg-gray-50'
                    }`}>
                      <div className="flex items-center space-x-3">
                        <Award className={`${
                          stats.usage69Triggered ? 'text-success-600' : 'text-gray-400'
                        }`} size={24} />
                        <div>
                          <p className="font-semibold">69 Sessions Bonus</p>
                          <p className="text-sm text-gray-600">
                            {stats.usage69Triggered ? 'Unlocked! +69 credits' : 'Complete 69 sessions to unlock'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className={`p-4 rounded-lg border-2 ${
                      stats.usage690Triggered 
                        ? 'border-success-200 bg-success-50' 
                        : 'border-gray-200 bg-gray-50'
                    }`}>
                      <div className="flex items-center space-x-3">
                        <Award className={`${
                          stats.usage690Triggered ? 'text-success-600' : 'text-gray-400'
                        }`} size={24} />
                        <div>
                          <p className="font-semibold">690 Sessions Bonus</p>
                          <p className="text-sm text-gray-600">
                            {stats.usage690Triggered ? 'Unlocked! +690 credits' : 'Complete 690 sessions to unlock'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'pending' && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('wallet.pendingTransactions')}
                </h3>
                
                {pendingTransactions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No pending transactions
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingTransactions.map((transaction, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-warning-100 rounded-full flex items-center justify-center">
                            <Clock className="text-warning-600" size={16} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              +{transaction.amount} credits
                            </p>
                            <p className="text-sm text-gray-600">
                              {transaction.description}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-warning-600">
                            {getDaysRemaining(transaction.maturesAt)} {t('wallet.days')} left
                          </p>
                          <p className="text-xs text-gray-500">
                            {t('wallet.maturesIn')} {formatDate(transaction.maturesAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('wallet.history')}
                </h3>
                
                {transactions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No transactions yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((transaction, index) => {
                      const Icon = getTransactionIcon(transaction.type);
                      return (
                        <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                              <Icon className="text-gray-600" size={16} />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {transaction.type === 'spent' ? '-' : '+'}
                                {transaction.amount} credits
                              </p>
                              <p className="text-sm text-gray-600">
                                {transaction.description}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`${getStatusBadge(transaction.status)} text-xs`}>
                              {transaction.status}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDate(transaction.earnedAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wallet;