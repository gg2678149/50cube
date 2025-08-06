import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  BookOpen, 
  Clock, 
  Play, 
  Filter, 
  Search,
  Star,
  Users,
  TrendingUp
} from 'lucide-react';
import axios from 'axios';

const Topics = () => {
  const { t } = useTranslation();
  const [topics, setTopics] = useState([]);
  const [filteredTopics, setFilteredTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    filterTopics();
  }, [topics, searchTerm, selectedCategory, selectedDifficulty]);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/topics');
      setTopics(response.data.topics);
      setFilteredTopics(response.data.topics);
    } catch (error) {
      console.error('Fetch topics error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTopics = () => {
    let filtered = topics;

    if (searchTerm) {
      filtered = filtered.filter(topic =>
        topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        topic.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        topic.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(topic => topic.category === selectedCategory);
    }

    if (selectedDifficulty) {
      filtered = filtered.filter(topic => topic.difficulty === selectedDifficulty);
    }

    setFilteredTopics(filtered);
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      beginner: 'text-success-600 bg-success-100',
      intermediate: 'text-warning-600 bg-warning-100',
      advanced: 'text-error-600 bg-error-100'
    };
    return colors[difficulty] || 'text-gray-600 bg-gray-100';
  };

  const categories = [...new Set(topics.map(topic => topic.category))];
  const difficulties = ['beginner', 'intermediate', 'advanced'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('topics.loadingTopics')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {t('topics.allTopics')}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose from our curated collection of interactive learning modules. 
            Each topic features 25 rounds of questions, reflections, and strategic choices.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card p-6 mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input appearance-none pr-8"
              >
                <option value="">{t('topics.category')}</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>

            {/* Difficulty Filter */}
            <div className="relative">
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="input appearance-none pr-8"
              >
                <option value="">{t('topics.difficulty')}</option>
                {difficulties.map(difficulty => (
                  <option key={difficulty} value={difficulty}>
                    {t(`topics.${difficulty}`)}
                  </option>
                ))}
              </select>
              <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>
          </div>

          {/* Active Filters */}
          {(searchTerm || selectedCategory || selectedDifficulty) && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200">
              {searchTerm && (
                <span className="badge badge-primary">
                  Search: {searchTerm}
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="ml-1 hover:text-primary-600"
                  >
                    ×
                  </button>
                </span>
              )}
              {selectedCategory && (
                <span className="badge badge-primary">
                  Category: {selectedCategory}
                  <button 
                    onClick={() => setSelectedCategory('')}
                    className="ml-1 hover:text-primary-600"
                  >
                    ×
                  </button>
                </span>
              )}
              {selectedDifficulty && (
                <span className="badge badge-primary">
                  Difficulty: {t(`topics.${selectedDifficulty}`)}
                  <button 
                    onClick={() => setSelectedDifficulty('')}
                    className="ml-1 hover:text-primary-600"
                  >
                    ×
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                  setSelectedDifficulty('');
                }}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredTopics.length} of {topics.length} topics
          </p>
        </div>

        {/* Topics Grid */}
        {filteredTopics.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="text-gray-400 mx-auto mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {t('topics.topicNotFound')}
            </h3>
            <p className="text-gray-600">
              Try adjusting your search or filters to find what you're looking for.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTopics.map((topic) => (
              <div key={topic.slug} className="card overflow-hidden hover:shadow-lg transition-shadow group">
                {/* Topic Header */}
                <div className="p-6 pb-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                      <BookOpen className="text-primary-600" size={24} />
                    </div>
                    <span className={`badge ${getDifficultyColor(topic.difficulty)}`}>
                      {t(`topics.${topic.difficulty}`)}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                    {topic.title}
                  </h3>
                  
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">
                    {topic.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {topic.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="badge bg-gray-100 text-gray-600 text-xs">
                        {tag}
                      </span>
                    ))}
                    {topic.tags.length > 3 && (
                      <span className="badge bg-gray-100 text-gray-600 text-xs">
                        +{topic.tags.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                {/* Topic Stats */}
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Clock size={14} />
                      <span>{topic.estimatedDuration} {t('topics.minutes')}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star size={14} />
                      <span>{topic.metadata?.rating?.toFixed(1) || 'New'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users size={14} />
                      <span>{topic.metadata?.reviewCount || 0}</span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="p-6 pt-4">
                  <Link
                    to={`/play/${topic.slug}`}
                    className="btn-primary w-full flex items-center justify-center space-x-2 group-hover:bg-primary-700 transition-colors"
                  >
                    <Play size={18} />
                    <span>{t('topics.startLearning')}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More (if needed) */}
        {filteredTopics.length > 0 && filteredTopics.length < topics.length && (
          <div className="text-center mt-8">
            <button className="btn-secondary">
              Load More Topics
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Topics;