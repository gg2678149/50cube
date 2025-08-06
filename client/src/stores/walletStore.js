import { create } from 'zustand';
import axios from 'axios';

export const useWalletStore = create((set, get) => ({
  balance: {
    available: 0,
    pending: 0,
    matured: 0,
    total: 0
  },
  transactions: [],
  pendingTransactions: [],
  stats: {},
  loading: false,
  error: null,

  fetchBalance: async () => {
    set({ loading: true, error: null });
    
    try {
      const response = await axios.get('/wallet/balance');
      set({ balance: response.data, loading: false });
      return { success: true };
    } catch (error) {
      console.error('Fetch balance error:', error);
      const message = error.response?.data?.message || 'Failed to fetch balance';
      set({ loading: false, error: message });
      return { success: false, message };
    }
  },

  fetchHistory: async (page = 1, limit = 20) => {
    set({ loading: true, error: null });
    
    try {
      const response = await axios.get(`/wallet/history?page=${page}&limit=${limit}`);
      const { transactions, ...rest } = response.data;
      
      set({ 
        transactions: page === 1 ? transactions : [...get().transactions, ...transactions],
        loading: false 
      });
      
      return { success: true, ...rest };
    } catch (error) {
      console.error('Fetch history error:', error);
      const message = error.response?.data?.message || 'Failed to fetch history';
      set({ loading: false, error: message });
      return { success: false, message };
    }
  },

  fetchPending: async () => {
    try {
      const response = await axios.get('/wallet/pending');
      set({ pendingTransactions: response.data.pendingTransactions });
      return { success: true };
    } catch (error) {
      console.error('Fetch pending error:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to fetch pending' };
    }
  },

  fetchStats: async () => {
    try {
      const response = await axios.get('/wallet/stats');
      set({ stats: response.data });
      return { success: true };
    } catch (error) {
      console.error('Fetch stats error:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to fetch stats' };
    }
  },

  refreshWallet: async () => {
    await Promise.all([
      get().fetchBalance(),
      get().fetchHistory(1, 10),
      get().fetchPending(),
      get().fetchStats()
    ]);
  }
}));