import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { videoAPI } from '../api/video';
import { interactionAPI } from '../api/interaction'; 
import axios from 'axios';
import { useAuth } from './AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const VideoContext = createContext({});

export const useVideo = () => useContext(VideoContext);

export const VideoProvider = ({ children }) => {
  const [feedVideos, setFeedVideos] = useState([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [videoStats, setVideoStats] = useState({});
  const [videoComments, setVideoComments] = useState({});
  const [uploads, setUploads] = useState({});
  
  const { user } = useAuth();
  const videoRefs = useRef({});

const uploadVideo = async (videoUri, videoData) => {
  const uploadId = Date.now().toString();

  try {
    const token = await AsyncStorage.getItem('userToken');
    if (!token) return { success: false, error: "Login Required" };

    setUploads(prev => ({
      ...prev,
      [uploadId]: { progress: 0, status: 'uploading' }
    }));

    const videoFormData = new FormData();

    if (videoUri.startsWith('blob:')) {
      const response = await fetch(videoUri);
      const blob = await response.blob();
      videoFormData.append('video', blob, 'video.mp4');
    } else {
      videoFormData.append('video', {
        uri: videoUri,
        type: 'video/mp4',
        name: 'video.mp4',
      });
    }

    videoFormData.append('title', videoData.title || 'Untitled');
    videoFormData.append('description', videoData.caption || '');
    videoFormData.append('hashtags', videoData.hashtags || '');
    videoFormData.append('thumbnailUrl', videoData.thumbnail || 'uploads/thumbnails/default.jpg');
    videoFormData.append('duration', videoData.duration || 0);

    const videoResponse = await axios.post('http://192.168.8.2:3000/api/videos/upload', videoFormData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${token}`
      },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploads(prev => ({
          ...prev,
          [uploadId]: { progress: percentCompleted, status: 'uploading' }
        }));
      },
    });

    console.log('Server Success:', videoResponse.data);

    setUploads(prev => ({
      ...prev,
      [uploadId]: { progress: 100, status: 'complete' }
    }));

   // if (videoResponse.data.success) {
  //setUploads(prev => ({ ...prev, [uploadId]: { progress: 100, status: //'complete' } })); 

   // await loadFeed(true);

    return { success: true, uploadId };
  // }
  } catch (error) {
    console.error('Server Error Detail:', error.response?.data || error.message);
    setUploads(prev => ({ ...prev, [uploadId]: { status: 'error', progress: 0 } }));
    return { success: false, error: error.message };
  }
};

  // Load feed videos
  const loadFeed = async (refresh = false) => {
    if (isLoading) return;
    
    try {
      setIsLoading(true);
      const pageToFetch = refresh ? 1 : page;
      const response = await videoAPI.getFeed(pageToFetch, 5);
      
      if (refresh) {
        setFeedVideos(response.videos);
        setPage(2);
      } else {
        setFeedVideos(prev => [...prev, ...response.videos]);
        setPage(prev => prev + 1);
      }
      
      setHasMore(response.hasMore);
      
      // Load initial stats for new videos (using interactionAPI)
      const videoIds = response.videos.map(v => v._id || v.id);
      if (videoIds.length > 0) {
       const batchStats = await interactionAPI.getBatchVideoMetrics( videoIds );
        setVideoStats(prev => ({ ...prev, ...batchStats }));
      }
      
    } catch (error) {
      console.log('Error loading feed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load video statistics
  const loadVideoStats = async (videoId) => {
    try {
      const stats = await interactionAPI.getVideoMetrics(videoId);
      setVideoStats(prev => ({ ...prev, [videoId]: stats }));
      return stats;
    } catch (error) {
      console.log('Error loading video stats:', error);
      return null;
    }
  };

  // Load video comments
  const loadComments = async (videoId, page = 1) => {
    try {
      const response = await interactionAPI.getComments(videoId, page);
      setVideoComments(prev => ({ 
        ...prev, 
        [videoId]: {
          comments: response.comments,
          total: response.total,
          hasMore: response.hasMore
        }
      }));
      return response;
    } catch (error) {
      console.log('Error loading comments:', error);
    }
  };

  // Like video
  const likeVideo = async (videoId) => {
    try {
      // Optimistic update
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          likes: (prev[videoId]?.likes || 0) + 1,
          isLiked: true,
        }
      }));

      await interactionAPI.likeVideo(videoId);
      
      // You could also trigger a notification here
      
    } catch (error) {
      // Revert on error
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          likes: (prev[videoId]?.likes || 0) - 1,
          isLiked: false,
        }
      }));
      console.log('Error liking video:', error);
    }
  };

  // Unlike video
  const unlikeVideo = async (videoId) => {
    try {
      // Optimistic update
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          likes: (prev[videoId]?.likes || 0) - 1,
          isLiked: false,
        }
      }));

      await interactionAPI.unlikeVideo(videoId);
      
    } catch (error) {
      // Revert on error
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          likes: (prev[videoId]?.likes || 0) + 1,
          isLiked: true,
        }
      }));
      console.log('Error unliking video:', error);
    }
  };

  // Bookmark video
  const bookmarkVideo = async (videoId) => {
    try {
      // Optimistic update
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          isBookmarked: true,
          bookmarks: (prev[videoId]?.bookmarks || 0) + 1,
        }
      }));

      await interactionAPI.bookmarkVideo(videoId);
      
    } catch (error) {
      // Revert on error
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          isBookmarked: false,
          bookmarks: (prev[videoId]?.bookmarks || 0) - 1,
        }
      }));
      console.log('Error bookmarking video:', error);
    }
  };

  // Remove bookmark
  const removeBookmark = async (videoId) => {
    try {
      // Optimistic update
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          isBookmarked: false,
          bookmarks: (prev[videoId]?.bookmarks || 0) - 1,
        }
      }));

      await interactionAPI.removeBookmark(videoId);
      
    } catch (error) {
      // Revert on error
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          isBookmarked: true,
          bookmarks: (prev[videoId]?.bookmarks || 0) + 1,
        }
      }));
      console.log('Error removing bookmark:', error);
    }
  };

  // Add comment
  const addComment = async (videoId, content, parentCommentId = null) => {
    try {
      const newComment = await interactionAPI.addComment(videoId, content, parentCommentId);
      
      // Update comments
      setVideoComments(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          comments: [newComment, ...(prev[videoId]?.comments || [])],
          total: (prev[videoId]?.total || 0) + 1,
        }
      }));

      // Update stats
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          comments: (prev[videoId]?.comments || 0) + 1,
        }
      }));

      return newComment;
    } catch (error) {
      console.log('Error adding comment:', error);
    }
  };

  // Delete comment
  const deleteComment = async (commentId, videoId) => {
    try {
      await interactionAPI.deleteComment(commentId);
      
      // Update comments
      setVideoComments(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          comments: prev[videoId]?.comments.filter(c => c.id !== commentId) || [],
          total: (prev[videoId]?.total || 0) - 1,
        }
      }));

      // Update stats
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          comments: (prev[videoId]?.comments || 0) - 1,
        }
      }));
    } catch (error) {
      console.log('Error deleting comment:', error);
    }
  };

  // Like comment
  const likeComment = async (commentId, videoId) => {
    try {
      await interactionAPI.likeComment(commentId);
      
      // Update comment likes in state
      setVideoComments(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          comments: prev[videoId]?.comments.map(c => 
            c.id === commentId 
              ? { ...c, likes: [...(c.likes || []), user.id], likeCount: (c.likeCount || 0) + 1 }
              : c
          )
        }
      }));
    } catch (error) {
      console.log('Error liking comment:', error);
    }
  };

  // Share video
  const shareVideo = async (videoId, platform = 'copy') => {
    try {
      const result = await interactionAPI.shareVideo(videoId, platform);
      
      // Update share count
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          shares: (prev[videoId]?.shares || 0) + 1,
        }
      }));

      return result;
    } catch (error) {
      console.log('Error sharing video:', error);
    }
  };

  // View video (increment view count)
  const viewVideo = async (videoId) => {
    try {
      // This would be an API call to increment view count
      // For now, just update local stats
      setVideoStats(prev => ({
        ...prev,
        [videoId]: {
          ...prev[videoId],
          views: (prev[videoId]?.views || 0) + 1,
        }
      }));
    } catch (error) {
      console.log('Error recording view:', error);
    }
  };

  // Register video ref for playback control
  const registerVideoRef = (videoId, ref) => {
    videoRefs.current[videoId] = ref;
  };

  // Play video
  const playVideo = (videoId) => {
    Object.keys(videoRefs.current).forEach(id => {
      if (id === videoId) {
        videoRefs.current[id]?.play();
      } else {
        videoRefs.current[id]?.pause();
      }
    });
  };

  // Pause all videos
  const pauseAllVideos = () => {
    Object.values(videoRefs.current).forEach(ref => ref?.pause());
  };

  // Get user's liked videos
  const getLikedVideos = async (page = 1) => {
    try {
      const response = await interactionAPI.getUserLikedVideos(page);
      return response;
    } catch (error) {
      console.log('Error getting liked videos:', error);
      return { videos: [], hasMore: false };
    }
  };

  // Get user's bookmarks
  const getBookmarkedVideos = async (page = 1) => {
    try {
      const response = await interactionAPI.getUserBookmarks(page);
      return response;
    } catch (error) {
      console.log('Error getting bookmarks:', error);
      return { videos: [], hasMore: false };
    }
  };

  // Create bookmark collection
  const createCollection = async (name, description = '', isPrivate = false) => {
    try {
      const collection = await interactionAPI.createCollection(name, description, isPrivate);
      return collection;
    } catch (error) {
      console.log('Error creating collection:', error);
    }
  };

  // Add video to collection
  const addVideoToCollection = async (collectionId, videoId) => {
    try {
      await interactionAPI.addVideoToCollection(collectionId, videoId);
      return true;
    } catch (error) {
      console.log('Error adding video to collection:', error);
      return false;
    }
  };

  return (
    <VideoContext.Provider
      value={{
        uploads,
        feedVideos,
        uploadVideo,
        currentVideoIndex,
        setCurrentVideoIndex,
        isLoading,
        hasMore,
        videoStats,
        videoComments,
        loadFeed,
        loadVideoStats,
        loadComments,
        likeVideo,
        unlikeVideo,
        bookmarkVideo,
        removeBookmark,
        addComment,
        deleteComment,
        likeComment,
        shareVideo,
        viewVideo,
        registerVideoRef,
        playVideo,
        pauseAllVideos,
        getLikedVideos,
        getBookmarkedVideos,
        createCollection,
        addVideoToCollection,
      }}
    >
      {children}
    </VideoContext.Provider>
  );
};