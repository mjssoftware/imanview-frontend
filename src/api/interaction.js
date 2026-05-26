import axios from './axios';

export const interactionAPI = {
  // ============ LIKE ENDPOINTS ============
  
  /**
   * Like a video
   * POST /api/interactions/videos/:videoId/like
   */
  likeVideo: async (videoId) => {
    try {
      const response = await axios.post(`/api/interactions/videos/${videoId}/like`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Unlike a video
   * DELETE /api/interactions/videos/:videoId/like
   */
  unlikeVideo: async (videoId) => {
    try {
      const response = await axios.delete(`/api/interactions/videos/${videoId}/like`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Check if user liked video
   * GET /api/interactions/videos/:videoId/like/status
   */
  checkLikeStatus: async (videoId) => {
    try {
      const response = await axios.get(`/api/interactions/videos/${videoId}/like/status`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get users who liked video
   * GET /api/interactions/videos/:videoId/likes
   */
  getVideoLikes: async (videoId, page = 1, limit = 20) => {
    try {
      const response = await axios.get(`/api/interactions/videos/${videoId}/likes`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get user's liked videos
   * GET /api/interactions/user/liked-videos
   */
  getUserLikedVideos: async (page = 1, limit = 20) => {
    try {
      const response = await axios.get('/api/interactions/user/liked-videos', {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ COMMENT ENDPOINTS ============

  /**
   * Add comment to video
   * POST /api/interactions/videos/:videoId/comments
   */
  addComment: async (videoId, content, parentCommentId = null) => {
    try {
      const response = await axios.post(`/api/interactions/videos/${videoId}/comments`, {
        content,
        parentCommentId
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get video comments
   * GET /api/interactions/videos/:videoId/comments
   */
  getComments: async (videoId, page = 1, limit = 20) => {
    try {
      const response = await axios.get(`/api/interactions/videos/${videoId}/comments`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get comment replies
   * GET /api/interactions/comments/:commentId/replies
   */
  getCommentReplies: async (commentId, page = 1, limit = 20) => {
    try {
      const response = await axios.get(`/api/interactions/comments/${commentId}/replies`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Update comment
   * PUT /api/interactions/comments/:commentId
   */
  updateComment: async (commentId, content) => {
    try {
      const response = await axios.put(`/api/interactions/comments/${commentId}`, { content });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Delete comment
   * DELETE /api/interactions/comments/:commentId
   */
  deleteComment: async (commentId) => {
    try {
      const response = await axios.delete(`/api/interactions/comments/${commentId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Like a comment
   * POST /api/interactions/comments/:commentId/like
   */
  likeComment: async (commentId) => {
    try {
      const response = await axios.post(`/api/interactions/comments/${commentId}/like`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Unlike a comment
   * DELETE /api/interactions/comments/:commentId/like
   */
  unlikeComment: async (commentId) => {
    try {
      const response = await axios.delete(`/api/interactions/comments/${commentId}/like`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ BOOKMARK ENDPOINTS ============

  /**
   * Bookmark video
   * POST /api/interactions/videos/:videoId/bookmark
   */
  bookmarkVideo: async (videoId) => {
    try {
      const response = await axios.post(`/api/interactions/videos/${videoId}/bookmark`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Remove bookmark
   * DELETE /api/interactions/videos/:videoId/bookmark
   */
  removeBookmark: async (videoId) => {
    try {
      const response = await axios.delete(`/api/interactions/videos/${videoId}/bookmark`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get user's bookmarks
   * GET /api/interactions/user/bookmarks
   */
  getUserBookmarks: async (page = 1, limit = 20) => {
    try {
      const response = await axios.get('/api/interactions/user/bookmarks', {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Create bookmark collection
   * POST /api/interactions/bookmark-collections
   */
  createCollection: async (name, description = '', isPrivate = false) => {
    try {
      const response = await axios.post('/api/interactions/bookmark-collections', {
        name,
        description,
        isPrivate
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get bookmark collections
   * GET /api/interactions/bookmark-collections
   */
  getCollections: async () => {
    try {
      const response = await axios.get('/api/interactions/bookmark-collections');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Update collection
   * PUT /api/interactions/bookmark-collections/:collectionId
   */
  updateCollection: async (collectionId, updates) => {
    try {
      const response = await axios.put(`/api/interactions/bookmark-collections/${collectionId}`, updates);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Delete collection
   * DELETE /api/interactions/bookmark-collections/:collectionId
   */
  deleteCollection: async (collectionId) => {
    try {
      const response = await axios.delete(`/api/interactions/bookmark-collections/${collectionId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Add video to collection
   * POST /api/interactions/bookmark-collections/:collectionId/videos/:videoId
   */
  addVideoToCollection: async (collectionId, videoId) => {
    try {
      const response = await axios.post(`/api/interactions/bookmark-collections/${collectionId}/videos/${videoId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Remove video from collection
   * DELETE /api/interactions/bookmark-collections/:collectionId/videos/:videoId
   */
  removeVideoFromCollection: async (collectionId, videoId) => {
    try {
      const response = await axios.delete(`/api/interactions/bookmark-collections/${collectionId}/videos/${videoId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ SHARE ENDPOINTS ============

  /**
   * Share video
   * POST /api/interactions/videos/:videoId/share
   */
  shareVideo: async (videoId, platform = 'copy') => {
    try {
      const response = await axios.post(`/api/interactions/videos/${videoId}/share`, {
        platform
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get share statistics
   * GET /api/interactions/videos/:videoId/share-stats
   */
  getShareStats: async (videoId) => {
    try {
      const response = await axios.get(`/api/interactions/videos/${videoId}/share-stats`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ METRICS ENDPOINTS ============

  /**
   * Get video metrics (likes, comments, shares, bookmarks)
   * GET /api/interactions/videos/:videoId/metrics
   */
  getVideoMetrics: async (videoId) => {
    try {
      const response = await axios.get(`/api/interactions/videos/${videoId}/metrics`);
      return response.data;
    } catch (error) {
      console.log('Error getting video metrics:', error);
      // Return default metrics if API fails
      return {
        likes: 0,
        comments: 0,
        shares: 0,
        bookmarks: 0,
        isLiked: false,
        isBookmarked: false
      };
    }
  },

  /**
   * Get user interaction summary
   * GET /api/interactions/user/summary
   */
  getUserInteractionSummary: async () => {
    try {
      const response = await axios.get('/api/interactions/user/summary');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get multiple videos metrics at once (batch)
   * POST /api/interactions/videos/metrics/batch
   */
  getBatchVideoMetrics: async (videoIds) => {
    try {
      const response = await axios.post('/api/interactions/videos/metrics/batch', { videoIds });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Get trending videos based on interactions
   * GET /api/interactions/trending
   */
  getTrendingVideos: async (period = 'week', limit = 20) => {
    try {
      const response = await axios.get('/api/interactions/trending', {
        params: { period, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default interactionAPI;