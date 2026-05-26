import axios from './axios';

export const userAPI = {
  // ============ PROFILE ENDPOINTS ============

  /**
   * Get user profile
   * GET /api/users/profile/:userId
   */
  getProfile: async (userId) => {
    try {
      const response = await axios.get(`/api/users/profile/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Update profile
   * PUT /api/users/profile
   */
  updateProfile: async (profileData) => {
    try {
      const response = await axios.put('/api/users/profile', profileData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Upload avatar
   * POST /api/users/profile/avatar
   */
  uploadAvatar: async (imageUri) => {
    try {
      const formData = new FormData();
      formData.append('avatar', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'avatar.jpg',
      });
      
      const response = await axios.post('/api/users/profile/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Upload cover image
   * POST /api/users/profile/cover
   */
  uploadCover: async (imageUri) => {
    try {
      const formData = new FormData();
      formData.append('cover', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'cover.jpg',
      });
      
      const response = await axios.post('/api/users/profile/cover', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get multiple profiles
   * POST /api/users/profiles/batch
   */
  getBatchProfiles: async (userIds) => {
    try {
      const response = await axios.post('/api/users/profiles/batch', { userIds });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ FOLLOW SYSTEM ============

  /**
   * Follow user
   * POST /api/users/follow/:userId
   */
  followUser: async (userId) => {
    try {
      const response = await axios.post(`/api/users/follow/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Unfollow user
   * DELETE /api/users/follow/:userId
   */
  unfollowUser: async (userId) => {
    try {
      const response = await axios.delete(`/api/users/follow/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get followers list
   * GET /api/users/:userId/followers
   */
  getFollowers: async (userId, page = 1, limit = 20) => {
    try {
      const response = await axios.get(`/api/users/${userId}/followers`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get following list
   * GET /api/users/:userId/following
   */
  getFollowing: async (userId, page = 1, limit = 20) => {
    try {
      const response = await axios.get(`/api/users/${userId}/following`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Accept follow request (for private accounts)
   * PUT /api/users/follow/accept/:followId
   */
  acceptFollowRequest: async (followId) => {
    try {
      const response = await axios.put(`/api/users/follow/accept/${followId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Reject follow request
   * DELETE /api/users/follow/reject/:followId
   */
  rejectFollowRequest: async (followId) => {
    try {
      const response = await axios.delete(`/api/users/follow/reject/${followId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Check follow status
   * GET /api/users/follow/status/:userId
   */
  checkFollowStatus: async (userId) => {
    try {
      const response = await axios.get(`/api/users/follow/status/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get follow requests (for private accounts)
   * GET /api/users/follow/requests
   */
  getFollowRequests: async () => {
    try {
      const response = await axios.get('/api/users/follow/requests');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ BLOCK SYSTEM ============

  /**
   * Block user
   * POST /api/users/block/:userId
   */
  blockUser: async (userId) => {
    try {
      const response = await axios.post(`/api/users/block/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Unblock user
   * DELETE /api/users/block/:userId
   */
  unblockUser: async (userId) => {
    try {
      const response = await axios.delete(`/api/users/block/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get blocked users
   * GET /api/users/blocked
   */
  getBlockedUsers: async () => {
    try {
      const response = await axios.get('/api/users/blocked');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Check block status
   * GET /api/users/block/status/:userId
   */
  checkBlockStatus: async (userId) => {
    try {
      const response = await axios.get(`/api/users/block/status/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ SETTINGS ============

  /**
   * Get user settings
   * GET /api/users/settings
   */
  getSettings: async () => {
    try {
      const response = await axios.get('/api/users/settings');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Update settings
   * PUT /api/users/settings
   */
  updateSettings: async (settings) => {
    try {
      const response = await axios.put('/api/users/settings', settings);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Update privacy settings
   * PUT /api/users/settings/privacy
   */
  updatePrivacySettings: async (privacySettings) => {
    try {
      const response = await axios.put('/api/users/settings/privacy', privacySettings);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Update notification settings
   * PUT /api/users/settings/notifications
   */
  updateNotificationSettings: async (notificationSettings) => {
    try {
      const response = await axios.put('/api/users/settings/notifications', notificationSettings);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ ACCOUNT MANAGEMENT ============

  /**
   * Deactivate account
   * POST /api/users/account/deactivate
   */
  deactivateAccount: async (password) => {
    try {
      const response = await axios.post('/api/users/account/deactivate', { password });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Delete account
   * DELETE /api/users/account
   */
  deleteAccount: async (password) => {
    try {
      const response = await axios.delete('/api/users/account', {
        data: { password }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Change password
   * POST /api/users/account/password
   */
  changePassword: async (currentPassword, newPassword) => {
    try {
      const response = await axios.post('/api/users/account/password', {
        currentPassword,
        newPassword
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Change email
   * POST /api/users/account/email
   */
  changeEmail: async (newEmail, password) => {
    try {
      const response = await axios.post('/api/users/account/email', {
        newEmail,
        password
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Verify email change
   * GET /api/users/account/email/verify/:token
   */
  verifyEmailChange: async (token) => {
    try {
      const response = await axios.get(`/api/users/account/email/verify/${token}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ SUGGESTIONS & SEARCH ============

  /**
   * Get suggested users
   * GET /api/users/suggestions
   */
  getSuggestions: async (limit = 20) => {
    try {
      const response = await axios.get('/api/users/suggestions', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Search users
   * GET /api/users/search
   */
  searchUsers: async (query, page = 1, limit = 20) => {
    try {
      const response = await axios.get('/api/users/search', {
        params: { query, page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get users by IDs (batch)
   * POST /api/users/batch
   */
  getUsersByIds: async (userIds) => {
    try {
      const response = await axios.post('/api/users/batch', { userIds });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

export default userAPI;