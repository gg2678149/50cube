import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Configure axios defaults
axios.defaults.baseURL = API_URL;

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: true,

      login: async (email, password) => {
        try {
          const response = await axios.post('/auth/login', { email, password });
          const { token, user } = response.data;
          
          // Set token in axios headers
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          set({
            user,
            token,
            isAuthenticated: true,
            loading: false
          });
          
          return { success: true };
        } catch (error) {
          console.error('Login error:', error);
          return { 
            success: false, 
            message: error.response?.data?.message || 'Login failed' 
          };
        }
      },

      register: async (username, email, password) => {
        try {
          const response = await axios.post('/auth/register', { 
            username, 
            email, 
            password 
          });
          const { token, user } = response.data;
          
          // Set token in axios headers
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          set({
            user,
            token,
            isAuthenticated: true,
            loading: false
          });
          
          return { success: true };
        } catch (error) {
          console.error('Register error:', error);
          return { 
            success: false, 
            message: error.response?.data?.message || 'Registration failed' 
          };
        }
      },

      logout: () => {
        // Remove token from axios headers
        delete axios.defaults.headers.common['Authorization'];
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false
        });
      },

      checkAuth: async () => {
        const { token } = get();
        
        if (!token) {
          set({ loading: false });
          return;
        }

        try {
          // Set token in axios headers
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          const response = await axios.get('/auth/me');
          set({
            user: response.data.user,
            isAuthenticated: true,
            loading: false
          });
        } catch (error) {
          console.error('Auth check failed:', error);
          // Clear invalid token
          delete axios.defaults.headers.common['Authorization'];
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false
          });
        }
      },

      updateUser: (userData) => {
        set(state => ({
          user: { ...state.user, ...userData }
        }));
      }
    }),
    {
      name: '50cube-auth',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);

// Initialize auth check on app start
useAuthStore.getState().checkAuth();