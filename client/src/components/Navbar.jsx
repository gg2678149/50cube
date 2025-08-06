import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Home, 
  BarChart3, 
  BookOpen, 
  Wallet, 
  User, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'es' : 'en';
    i18n.changeLanguage(newLang);
  };

  const navItems = [
    { to: '/dashboard', icon: BarChart3, label: t('navigation.dashboard') },
    { to: '/topics', icon: BookOpen, label: t('navigation.topics') },
    { to: '/wallet', icon: Wallet, label: t('navigation.wallet') },
    { to: '/profile', icon: User, label: t('navigation.profile') },
  ];

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-2 text-xl font-bold text-primary-600 hover:text-primary-700 transition-colors"
          >
            <div className="w-8 h-8 bg-gradient-primary rounded-md flex items-center justify-center text-white font-bold">
              50
            </div>
            <span>cube</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {isAuthenticated ? (
              <>
                {navItems.map(({ to, icon: Icon, label }) => (
                  <Link
                    key={to}
                    to={to}
                    className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </Link>
                ))}
                
                <div className="flex items-center space-x-4 border-l border-gray-200 pl-4">
                  <button
                    onClick={toggleLanguage}
                    className="px-2 py-1 text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    {i18n.language.toUpperCase()}
                  </button>
                  
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary-600">
                        {user?.username?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm text-gray-700">{user?.username}</span>
                  </div>
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-gray-700 hover:text-error-600 transition-colors"
                  >
                    <LogOut size={18} />
                    <span>{t('auth.logout')}</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <button
                  onClick={toggleLanguage}
                  className="px-2 py-1 text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
                >
                  {i18n.language.toUpperCase()}
                </button>
                
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-primary-600 transition-colors"
                >
                  {t('auth.login')}
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                >
                  {t('auth.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-primary-600 hover:bg-gray-100 transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 animate-fade-in">
            {isAuthenticated ? (
              <div className="space-y-2">
                {navItems.map(({ to, icon: Icon, label }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-md text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </Link>
                ))}
                
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="flex items-center justify-between px-3 py-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-600">
                          {user?.username?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="text-sm text-gray-700">{user?.username}</span>
                    </div>
                    
                    <button
                      onClick={toggleLanguage}
                      className="px-2 py-1 text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
                    >
                      {i18n.language.toUpperCase()}
                    </button>
                  </div>
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 w-full px-3 py-2 rounded-md text-gray-700 hover:text-error-600 hover:bg-error-50 transition-colors"
                  >
                    <LogOut size={18} />
                    <span>{t('auth.logout')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={toggleLanguage}
                  className="flex items-center justify-center w-full px-3 py-2 rounded-md text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                >
                  Language: {i18n.language.toUpperCase()}
                </button>
                
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full px-3 py-2 rounded-md text-center text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                >
                  {t('auth.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full btn-primary text-center"
                >
                  {t('auth.register')}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;