import React, { createContext, useState, useContext, useEffect } from 'react';
import { userAPI } from '../api/user';
import { videoAPI } from '../api/video';
import { interactionAPI } from '../api/interaction';
import { useAuth } from './AuthContext';

const UserContext = createContext({});

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followRequests, setFollowRequests] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMoreFollowers, setHasMoreFollowers] = useState(true);
  const [hasMoreFollowing, setHasMoreFollowing] = useState(true);
  const [followerPage, setFollowerPage] = useState(1);
  const [followingPage, setFollowingPage] = useState(1);
  const [userVideos, setUserVideos] = useState([]);
  const [likedVideos, setLikedVideos] = useState([]);
  const [savedVideos, setSavedVideos] = useState([]);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadInitialData();
    }
  }, [user]);


const loadInitialData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadCurrentUser(),
        loadUserVideos(),
        loadSettings(),
        loadBlockedUsers(),
        loadSuggestions(),
        loadLikedVideos(),
        loadSavedVideos()
      ]);
      
      if (user.isPrivate) {
        loadFollowRequests();
      }
    } catch (error) {
      console.log('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };


  // ============ PROFILE MANAGEMENT ============

  const loadCurrentUser = async () => {
    try {
      const profile = await userAPI.getProfile(user.id);
      setCurrentUser(profile);
      return profile;
    } catch (error) {
      console.log('Error loading profile:', error);
    }
  };


  const updateProfile = async (profileData) => {
    try {
      setIsLoading(true);
      const updated = await userAPI.updateProfile(profileData);
      setCurrentUser(updated);
      return { success: true, data: updated };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

   const uploadAvatar = async (imageUri) => {
    try {
      setIsLoading(true);
      const result = await userAPI.uploadAvatar(imageUri);
      setCurrentUser(prev => ({ ...prev, avatar: result.avatarUrl }));
      return { success: true, avatarUrl: result.avatarUrl };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };
 


  const uploadCover = async (imageUri) => {
    try {
      setIsLoading(true);
      const result = await userAPI.uploadCover(imageUri);
      setCurrentUser(prev => ({ ...prev, coverImage: result.coverUrl }));
      return { success: true, coverUrl: result.coverUrl };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // ============ FOLLOW SYSTEM ============

  const loadFollowers = async (userId, refresh = false) => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      const newPage = refresh ? 1 : followerPage;
      const data = await userAPI.getFollowers(userId, newPage, 20);

      if (refresh) {
        setFollowers(data.users);
        setFollowerPage(2);
      } else {
        setFollowers(prev => [...prev, ...data.users]);
        setFollowerPage(prev => prev + 1);
      }

      setHasMoreFollowers(data.hasMore);
      return data.users;
    } catch (error) {
      console.log('Error loading followers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFollowing = async (userId, refresh = false) => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      const newPage = refresh ? 1 : followingPage;
      const data = await userAPI.getFollowing(userId, newPage, 20);

      if (refresh) {
        setFollowing(data.users);
        setFollowingPage(2);
      } else {
        setFollowing(prev => [...prev, ...data.users]);
        setFollowingPage(prev => prev + 1);
      }

      setHasMoreFollowing(data.hasMore);
      return data.users;
    } catch (error) {
      console.log('Error loading following:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const followUser = async (userId) => {
    try {
      const result = await userAPI.followUser(userId);

      // Update local state
      if (result.status === 'pending') {
        // Private account - follow request sent
        setFollowRequests(prev => [...prev, result.request]);
      } else {
        // Public account - immediately following
        setFollowing(prev => [...prev, result.user]);
      }

      // Update current user's following count
      setCurrentUser(prev => ({
        ...prev,
        followingCount: (prev.followingCount || 0) + 1,
      }));

      return { success: true, ...result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const unfollowUser = async (userId) => {
    try {
      const result = await userAPI.unfollowUser(userId);

      // Update local state
      setFollowing(prev => prev.filter(u => u.id !== userId));

      // Update current user's following count
      setCurrentUser(prev => ({
        ...prev,
        followingCount: Math.max(0, (prev.followingCount || 0) - 1),
      }));

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const checkFollowStatus = async (userId) => {
    try {
      return await userAPI.checkFollowStatus(userId);
    } catch (error) {
      console.log('Error checking follow status:', error);
      return { isFollowing: false, isPending: false };
    }
  };

  // ============ FOLLOW REQUESTS ============

  const loadFollowRequests = async () => {
    try {
      const data = await userAPI.getFollowRequests();
      setFollowRequests(data.requests);
      return data.requests;
    } catch (error) {
      console.log('Error loading follow requests:', error);
    }
  };

  const acceptFollowRequest = async (followId) => {
    try {
      const result = await userAPI.acceptFollowRequest(followId);

      // Update local state
      setFollowRequests(prev => prev.filter(r => r.id !== followId));
      setFollowers(prev => [...prev, result.user]);

      // Update current user's followers count
      setCurrentUser(prev => ({
        ...prev,
        followersCount: (prev.followersCount || 0) + 1,
      }));

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const rejectFollowRequest = async (followId) => {
    try {
      await userAPI.rejectFollowRequest(followId);

      // Update local state
      setFollowRequests(prev => prev.filter(r => r.id !== followId));

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ============ BLOCK SYSTEM ============

  const loadBlockedUsers = async () => {
    try {
      const data = await userAPI.getBlockedUsers();
      setBlockedUsers(data.users);
      return data.users;
    } catch (error) {
      console.log('Error loading blocked users:', error);
    }
  };

  const blockUser = async (userId) => {
    try {
      const result = await userAPI.blockUser(userId);

      // Update local state
      setBlockedUsers(prev => [...prev, result.user]);

      // Remove from followers/following if present
      setFollowers(prev => prev.filter(u => u.id !== userId));
      setFollowing(prev => prev.filter(u => u.id !== userId));

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const unblockUser = async (userId) => {
    try {
      await userAPI.unblockUser(userId);

      // Update local state
      setBlockedUsers(prev => prev.filter(u => u.id !== userId));

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const checkBlockStatus = async (userId) => {
    try {
      return await userAPI.checkBlockStatus(userId);
    } catch (error) {
      console.log('Error checking block status:', error);
      return { isBlocked: false, isBlocker: false };
    }
  };

  // ============ VIDEO & INTERACTION DATA ============

  const loadUserVideos = async () => {
    try {
      const videos = await videoAPI.getUserVideos(user.id);
      setUserVideos(videos);
    } catch (error) {
      console.log('Error loading user videos:', error);
    }
  };

  const loadLikedVideos = async () => {
    try {
      const response = await interactionAPI.getUserLikedVideos();
      setLikedVideos(response.videos || []);
    } catch (error) {
      console.log('Error loading liked videos:', error);
    }
  };

  const loadSavedVideos = async () => {
    try {
      const response = await interactionAPI.getUserBookmarks();
      setSavedVideos(response.videos || []);
    } catch (error) {
      console.log('Error loading saved videos:', error);
    }
  };

  // ============ SETTINGS ============

  const loadSettings = async () => {
    try {
      const data = await userAPI.getSettings();
      setSettings(data);
      return data;
    } catch (error) {
      console.log('Error loading settings:', error);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      const updated = await userAPI.updateSettings(newSettings);
      setSettings(updated);
      return { success: true, data: updated };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updatePrivacySettings = async (privacySettings) => {
    try {
      const updated = await userAPI.updatePrivacySettings(privacySettings);
      setSettings(prev => ({ ...prev, privacy: updated }));
      
      // Update user's private status
      if (privacySettings.isPrivate !== undefined) {
        setCurrentUser(prev => ({ ...prev, isPrivate: privacySettings.isPrivate }));
      }

      return { success: true, data: updated };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateNotificationSettings = async (notificationSettings) => {
    try {
      const updated = await userAPI.updateNotificationSettings(notificationSettings);
      setSettings(prev => ({ ...prev, notifications: updated }));
      return { success: true, data: updated };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ============ ACCOUNT MANAGEMENT ============

  const changePassword = async (currentPassword, newPassword) => {
    try {
      setIsLoading(true);
      const result = await userAPI.changePassword(currentPassword, newPassword);
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const changeEmail = async (newEmail, password) => {
    try {
      setIsLoading(true);
      const result = await userAPI.changeEmail(newEmail, password);
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const deactivateAccount = async (password) => {
    try {
      setIsLoading(true);
      const result = await userAPI.deactivateAccount(password);
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAccount = async (password) => {
    try {
      setIsLoading(true);
      const result = await userAPI.deleteAccount(password);
      return { success: true, message: result.message };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // ============ SUGGESTIONS & SEARCH ============

  const loadSuggestions = async () => {
    try {
      const data = await userAPI.getSuggestions();
      setSuggestions(data.users);
      return data.users;
    } catch (error) {
      console.log('Error loading suggestions:', error);
    }
  };

  const searchUsers = async (query, page = 1) => {
    try {
      return await userAPI.searchUsers(query, page);
    } catch (error) {
      console.log('Error searching users:', error);
      return { users: [], hasMore: false };
    }
  };

  const getUsersByIds = async (userIds) => {
    try {
      return await userAPI.getUsersByIds(userIds);
    } catch (error) {
      console.log('Error getting users by ids:', error);
      return [];
    }
  };

  // ============ UTILITY FUNCTIONS ============

  const getRelationship = async (userId) => {
    try {
      const [followStatus, blockStatus] = await Promise.all([
        checkFollowStatus(userId),
        checkBlockStatus(userId),
      ]);

      return {
        isFollowing: followStatus.isFollowing,
        isPending: followStatus.isPending,
        isFollowedBy: followStatus.isFollowedBy,
        isBlocked: blockStatus.isBlocked,
        isBlocker: blockStatus.isBlocker,
      };
    } catch (error) {
      console.log('Error getting relationship:', error);
      return {
        isFollowing: false,
        isPending: false,
        isFollowedBy: false,
        isBlocked: false,
        isBlocker: false,
      };
    }
  };

  return (
    <UserContext.Provider
      value={{
        // State
        currentUser,
        userVideos,
        likedVideos,
        savedVideos,
        followers,
        following,
        followRequests,
        blockedUsers,
        settings,
        suggestions,
        followerPage,
        followingPage,
        isLoading,
        hasMoreFollowers,
        hasMoreFollowing,

        // Profile functions
        loadCurrentUser,
        updateProfile,
        uploadAvatar,
        uploadCover,

        // Follow functions
        loadFollowers,
        loadFollowing,
        followUser,
        unfollowUser,
        checkFollowStatus,

        // Follow request functions
        loadFollowRequests,
        acceptFollowRequest,
        rejectFollowRequest,

        // Block functions
        loadBlockedUsers,
        blockUser,
        unblockUser,
        checkBlockStatus,

        // Data Functions
        loadUserVideos,
        loadLikedVideos,
        loadSavedVideos,

        // Settings functions
        loadSettings,
        updateSettings,
        updatePrivacySettings,
        updateNotificationSettings,

        // Account functions
        changePassword,
        changeEmail,
        deactivateAccount,
        deleteAccount,

        // Search functions
        loadSuggestions,
        searchUsers,
        getUsersByIds,

        // Utility
        getRelationship,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};