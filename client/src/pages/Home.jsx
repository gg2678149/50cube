import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Play, 
  Trophy, 
  Zap, 
  Clock, 
  Users, 
  BookOpen,
  ArrowRight,
  Star
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

const Home = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthStore();

  const features = [
    {
      icon: Play,
      title: 'Interactive Sessions',
      description: '25-round learning sessions with instant feedback and smart branching paths.',
      color: 'text-primary-600'
    },
    {
      icon: Trophy,
      title: 'Points & Rewards',
      description: 'Earn credits that mature over 45 days, with milestone bonuses at 69 and 690 sessions.',
      color: 'text-success-600'
    },
    {
      icon: Zap,
      title: 'Smart Validation',
      description: 'AI-powered reflection validation ensures quality learning with keyword matching.',
      color: 'text-warning-600'
    },
    {
      icon: Clock,
      title: 'Bite-sized Learning',
      description: 'Complete meaningful learning sessions in just 5-10 minutes.',
      color: 'text-purple-600'
    },
    {
      icon: Users,
      title: 'Personalized Paths',
      description: 'Choose your learning path at strategic fork points during sessions.',
      color: 'text-indigo-600'
    },
    {
      icon: BookOpen,
      title: 'Quality Content',
      description: 'Curated topics across programming, design, and professional skills.',
      color: 'text-emerald-600'
    }
  ];

  const stats = [
    { label: 'Active Learners', value: '2,500+' },
    { label: 'Learning Sessions', value: '15,000+' },
    { label: 'Topics Available', value: '150+' },
    { label: 'Average Rating', value: '4.8/5' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-primary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
            Learn Smarter with
            <span className="block mt-2">Interactive Modules</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto text-balance">
            Master new skills through bite-sized 25-round sessions with smart validation, 
            reflection prompts, and a unique credit maturation system.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {isAuthenticated ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="btn bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3 flex items-center space-x-2"
                >
                  <Play size={20} />
                  <span>Go to Dashboard</span>
                </Link>
                <Link 
                  to="/topics" 
                  className="btn bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-600 text-lg px-8 py-3 flex items-center space-x-2"
                >
                  <BookOpen size={20} />
                  <span>Browse Topics</span>
                </Link>
              </>
            ) : (
              <>
                <Link 
                  to="/register" 
                  className="btn bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3 flex items-center space-x-2"
                >
                  <Play size={20} />
                  <span>Start Learning Free</span>
                </Link>
                <Link 
                  to="/login" 
                  className="btn bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-600 text-lg px-8 py-3"
                >
                  {t('auth.login')}
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose 50cube?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto text-balance">
              Our unique approach combines interactive learning with gamification 
              and long-term reward systems.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card p-6 hover:shadow-lg transition-shadow group">
                <div className={`w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${feature.color}`}>
                  <feature.icon size={24} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Simple, effective learning in three steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Choose Your Topic
              </h3>
              <p className="text-gray-600">
                Select from 150+ curated topics across programming, design, and professional skills.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Complete 25 Rounds
              </h3>
              <p className="text-gray-600">
                Answer questions, write reflections, and choose your learning path at strategic forks.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Earn & Mature Credits
              </h3>
              <p className="text-gray-600">
                Credits mature over 45 days, with bonus rewards at 69 and 690 completed sessions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of learners who are building skills through our interactive, 
            gamified learning platform.
          </p>
          
          {!isAuthenticated && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                to="/register" 
                className="btn bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3 flex items-center space-x-2"
              >
                <span>Get Started Free</span>
                <ArrowRight size={20} />
              </Link>
              <div className="flex items-center space-x-2 text-blue-100">
                <Star className="fill-current" size={16} />
                <span className="text-sm">No credit card required</span>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;