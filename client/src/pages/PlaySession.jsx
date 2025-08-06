import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { 
  Clock, 
  Trophy, 
  CheckCircle, 
  XCircle, 
  ArrowRight,
  RotateCcw,
  BookOpen,
  MessageSquare
} from 'lucide-react';
import { useSessionStore } from '../stores/sessionStore';

const PlaySession = () => {
  const { topicSlug } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const {
    currentSession,
    sessionData,
    startSession,
    submitAnswer,
    submitReflection,
    loading
  } = useSessionStore();

  const [currentRound, setCurrentRound] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [showReflection, setShowReflection] = useState(false);
  const [reflection, setReflection] = useState({
    central: '',
    fact1: '',
    fact2: '',
    fact3: ''
  });
  const [startTime, setStartTime] = useState(Date.now());

  useEffect(() => {
    if (topicSlug && !currentSession) {
      handleStartSession();
    }
  }, [topicSlug]);

  const handleStartSession = async () => {
    const result = await startSession(topicSlug);
    if (result.success) {
      setCurrentRound(1);
      setStartTime(Date.now());
      toast.success('Session started!');
    } else {
      toast.error(result.message);
      navigate('/topics');
    }
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null) {
      toast.error('Please select an answer');
      return;
    }

    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    const result = await submitAnswer(
      currentSession.sessionId,
      currentRound,
      selectedAnswer,
      timeSpent
    );

    if (result.success) {
      setLastResult(result.result);
      setShowResult(true);
      setStartTime(Date.now()); // Reset timer for next round
    } else {
      toast.error(result.message);
    }
  };

  const handleNextAction = () => {
    const { next } = lastResult;
    
    if (next === 'end') {
      navigate('/dashboard');
      toast.success('Session completed!');
      return;
    }

    if (next === 'recap') {
      // Show recap screen (could be implemented)
      handleNextRound();
    } else if (next === 'fork') {
      // Show fork options (could be implemented)
      handleNextRound();
    } else {
      handleNextRound();
    }
  };

  const handleNextRound = () => {
    setCurrentRound(prev => prev + 1);
    setSelectedAnswer(null);
    setShowResult(false);
    setLastResult(null);
    setShowReflection(true); // Show reflection after each round
  };

  const handleSubmitReflection = async () => {
    if (!reflection.central || !reflection.fact1 || !reflection.fact2 || !reflection.fact3) {
      toast.error('Please fill in all reflection fields');
      return;
    }

    const result = await submitReflection(
      currentSession.sessionId,
      currentRound - 1, // Previous round
      reflection.central,
      reflection.fact1,
      reflection.fact2,
      reflection.fact3
    );

    if (result.success) {
      if (result.result.accepted) {
        toast.success(`${t('session.reflectionAccepted')} (+${result.result.score} points)`);
      } else {
        toast.error(`${t('session.reflectionRejected')}: ${result.result.reason}`);
      }
      
      setReflection({ central: '', fact1: '', fact2: '', fact3: '' });
      setShowReflection(false);
    } else {
      toast.error(result.message);
    }
  };

  const handleSkipReflection = () => {
    setReflection({ central: '', fact1: '', fact2: '', fact3: '' });
    setShowReflection(false);
  };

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

  if (!sessionData || !currentSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BookOpen size={48} className="text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Session Not Found</h2>
          <p className="text-gray-600 mb-4">Unable to load the learning session.</p>
          <button 
            onClick={() => navigate('/topics')}
            className="btn-primary"
          >
            Back to Topics
          </button>
        </div>
      </div>
    );
  }

  const currentRoundData = sessionData.rounds.find(r => r.id === currentRound);
  
  if (!currentRoundData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Trophy size={48} className="text-success-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Session Complete!</h2>
          <p className="text-gray-600 mb-4">
            Final Score: {currentSession.score} points
          </p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Reflection Modal
  if (showReflection) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="card p-8">
            <div className="flex items-center space-x-3 mb-6">
              <MessageSquare className="text-primary-600" size={24} />
              <h2 className="text-2xl font-bold text-gray-900">
                {t('session.reflection')}
              </h2>
            </div>

            <p className="text-gray-600 mb-6">
              Reflect on what you learned in the previous round. Write one central thought 
              and three key facts. This helps reinforce your learning.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('session.centralThought')}
                </label>
                <textarea
                  value={reflection.central}
                  onChange={(e) => setReflection({ ...reflection, central: e.target.value })}
                  className="input h-24 resize-none"
                  placeholder="What was the main concept or insight from this round?"
                  maxLength={300}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {reflection.central.length}/300 characters
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {[1, 2, 3].map(num => (
                  <div key={num}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t(`session.fact${num}`)}
                    </label>
                    <textarea
                      value={reflection[`fact${num}`]}
                      onChange={(e) => setReflection({ 
                        ...reflection, 
                        [`fact${num}`]: e.target.value 
                      })}
                      className="input h-20 resize-none"
                      placeholder={`Key fact ${num}...`}
                      maxLength={100}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {reflection[`fact${num}`].length}/100
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center mt-8">
              <button
                onClick={handleSkipReflection}
                className="btn-secondary"
              >
                {t('common.skip')}
              </button>
              
              <button
                onClick={handleSubmitReflection}
                className="btn-primary"
                disabled={!reflection.central || !reflection.fact1 || !reflection.fact2 || !reflection.fact3}
              >
                {t('session.submitReflection')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Progress Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">
              {sessionData.topic.title}
            </div>
            <div className="text-sm text-gray-600">
              Score: {currentSession?.score || 0}
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentRound / 25) * 100}%` }}
            ></div>
          </div>
          
          <p className="text-sm text-gray-600">
            {t('session.question')} {currentRound} {t('session.of')} 25
          </p>
        </div>

        {/* Question Card */}
        <div className="card p-8 mb-6">
          {!showResult ? (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {currentRoundData.question}
              </h2>

              <div className="space-y-3 mb-8">
                {currentRoundData.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedAnswer(index)}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      selectedAnswer === index
                        ? 'border-primary-600 bg-primary-50 text-primary-900'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span className="font-medium mr-3">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    {option}
                  </button>
                ))}
              </div>

              <div className="text-center">
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedAnswer === null || loading}
                  className="btn-primary px-8 py-3 text-lg disabled:opacity-50"
                >
                  {loading ? t('common.loading') : t('session.submitAnswer')}
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Result Display */}
              <div className="text-center mb-6">
                {lastResult.correct ? (
                  <CheckCircle size={64} className="text-success-600 mx-auto mb-4" />
                ) : (
                  <XCircle size={64} className="text-error-600 mx-auto mb-4" />
                )}
                
                <h3 className="text-2xl font-bold mb-2">
                  {lastResult.correct ? t('session.correct') : t('session.incorrect')}
                </h3>
                
                <p className="text-lg text-gray-600 mb-4">
                  +{lastResult.points} points
                </p>
              </div>

              {lastResult.explanation && (
                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    {t('session.explanation')}
                  </h4>
                  <p className="text-blue-800">{lastResult.explanation}</p>
                </div>
              )}

              <div className="text-center">
                <button
                  onClick={handleNextAction}
                  className="btn-primary px-8 py-3 text-lg flex items-center space-x-2 mx-auto"
                >
                  <span>
                    {lastResult.next === 'end' 
                      ? t('common.finish') 
                      : t('session.nextRound')
                    }
                  </span>
                  <ArrowRight size={20} />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Session Info */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="card p-4 text-center">
            <Clock className="text-primary-600 mx-auto mb-2" size={24} />
            <p className="text-sm text-gray-600">Round Time</p>
            <p className="font-semibold">
              {Math.floor((Date.now() - startTime) / 1000)}s
            </p>
          </div>
          
          <div className="card p-4 text-center">
            <Trophy className="text-success-600 mx-auto mb-2" size={24} />
            <p className="text-sm text-gray-600">Current Score</p>
            <p className="font-semibold">{currentSession?.score || 0}</p>
          </div>
          
          <div className="card p-4 text-center">
            <RotateCcw className="text-warning-600 mx-auto mb-2" size={24} />
            <p className="text-sm text-gray-600">Accuracy</p>
            <p className="font-semibold">
              {currentSession?.answers?.length > 0 
                ? Math.round((currentSession.answers.filter(a => a.correct).length / currentSession.answers.length) * 100)
                : 0}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaySession;