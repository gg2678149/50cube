import { create } from 'zustand';
import axios from 'axios';

export const useSessionStore = create((set, get) => ({
  currentSession: null,
  sessionData: null,
  loading: false,
  error: null,

  startSession: async (topicSlug) => {
    set({ loading: true, error: null });
    
    try {
      const response = await axios.post('/session/start', { topicSlug });
      const sessionData = response.data;
      
      set({
        currentSession: {
          sessionId: sessionData.sessionId,
          topicSlug,
          currentRound: 1,
          score: 0,
          answers: []
        },
        sessionData,
        loading: false
      });
      
      return { success: true, sessionData };
    } catch (error) {
      console.error('Start session error:', error);
      const message = error.response?.data?.message || 'Failed to start session';
      set({ loading: false, error: message });
      return { success: false, message };
    }
  },

  submitAnswer: async (sessionId, roundId, answer, timeSpent = 0) => {
    set({ loading: true, error: null });
    
    try {
      const response = await axios.post('/session/answer', {
        sessionId,
        roundId,
        answer,
        timeSpent
      });
      
      const result = response.data;
      
      // Update current session
      set(state => ({
        currentSession: {
          ...state.currentSession,
          currentRound: roundId + 1,
          score: result.currentScore,
          answers: [...(state.currentSession?.answers || []), {
            roundId,
            answer,
            correct: result.correct,
            points: result.points
          }]
        },
        loading: false
      }));
      
      return { success: true, result };
    } catch (error) {
      console.error('Submit answer error:', error);
      const message = error.response?.data?.message || 'Failed to submit answer';
      set({ loading: false, error: message });
      return { success: false, message };
    }
  },

  submitReflection: async (sessionId, roundId, central, fact1, fact2, fact3) => {
    try {
      const response = await axios.post('/reflections', {
        sessionId,
        roundId,
        central,
        fact1,
        fact2,
        fact3
      });
      
      return { success: true, result: response.data };
    } catch (error) {
      console.error('Submit reflection error:', error);
      const message = error.response?.data?.message || 'Failed to submit reflection';
      return { success: false, message };
    }
  },

  getSession: async (sessionId) => {
    set({ loading: true, error: null });
    
    try {
      const response = await axios.get(`/session/${sessionId}`);
      set({ currentSession: response.data, loading: false });
      return { success: true, session: response.data };
    } catch (error) {
      console.error('Get session error:', error);
      const message = error.response?.data?.message || 'Failed to get session';
      set({ loading: false, error: message });
      return { success: false, message };
    }
  },

  clearSession: () => {
    set({
      currentSession: null,
      sessionData: null,
      loading: false,
      error: null
    });
  }
}));