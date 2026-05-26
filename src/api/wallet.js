import axios from './axios';

export const walletAPI = {
  // Get wallet details
  getWallet: async () => {
    try {
      const response = await axios.get('/api/wallet');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get wallet balance
  getBalance: async () => {
    try {
      const response = await axios.get('/api/wallet/balance');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get transaction history
  getTransactions: async (page = 1, limit = 20) => {
    try {
      const response = await axios.get('/api/wallet/transactions', {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get single transaction
  getTransaction: async (transactionId) => {
    try {
      const response = await axios.get(`/api/wallet/transactions/${transactionId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Deposit endpoints
  createDeposit: async (depositData) => {
    try {
      const response = await axios.post('/api/wallet/deposit', depositData);
      return response.data; 
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getDepositMethods: async () => {
    try {
      const response = await axios.get('/api/wallet/deposit/methods');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Gift endpoints
  getAllGifts: async () => {
    try {
      const response = await axios.get('/api/wallet/gifts');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getGift: async (giftId) => {
    try {
      const response = await axios.get(`/api/wallet/gifts/${giftId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  sendGift: async (creatorId, giftId, message = '') => {
    try {
      const response = await axios.post('/api/wallet/gifts/send', {
        creatorId,
        giftId,
        message
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getTopGifters: async (creatorId, period = 'all') => {
    try {
      const response = await axios.get(`/api/wallet/gifts/top-gifters/${creatorId}`, {
        params: { period }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Subscription endpoints
  getSubscriptionTiers: async (creatorId) => {
    try {
      const response = await axios.get(`/api/wallet/subscriptions/tiers`, {
        params: { creatorId }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  subscribeToCreator: async (creatorId, tierId) => {
    try {
      const response = await axios.post('/api/wallet/subscriptions/subscribe', {
        creatorId,
        tierId
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  cancelSubscription: async (subscriptionId) => {
    try {
      const response = await axios.post(`/api/wallet/subscriptions/${subscriptionId}/cancel`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getMySubscriptions: async () => {
    try {
      const response = await axios.get('/api/wallet/subscriptions/my-subscriptions');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getMySubscribers: async () => {
    try {
      const response = await axios.get('/api/wallet/subscriptions/my-subscribers');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Withdrawal endpoints
  requestWithdrawal: async (amount, method, details) => {
    try {
      const response = await axios.post('/api/wallet/withdrawals', {
        amount,
        method,
        details
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getWithdrawalHistory: async () => {
    try {
      const response = await axios.get('/api/wallet/withdrawals');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getWithdrawalMethods: async () => {
    try {
      const response = await axios.get('/api/wallet/withdrawals/methods');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};