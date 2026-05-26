import axios from './axios';
import { Platform } from 'react-native';
import * as VideoThumbnails from 'expo-video-thumbnails';
import * as FileSystem from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export const videoAPI = {

getFeed: async () => {
    try {
      const response = await axios.get(`/api/videos/feed`);
      return response.data; 
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },
  // ============ UPLOAD ENDPOINTS ============

  /**
   * Get presigned URL for direct upload to cloud storage
   * GET /api/videos/upload-url
   */
  getUploadUrl: async (fileInfo) => {
    try {
      const response = await axios.post('/api/videos/upload-url', {
        params: {
          filename: fileInfo.filename,
          contentType: fileInfo.type || 'video/mp4',
          size: fileInfo.size,
          folder: fileInfo.folder || 'videos'
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Upload video file to presigned URL with progress
   * PUT to the presigned URL
   */

uploadVideoToBackend: async (videoUri, thumbnailUri, videoData, onProgress) => {
  try {
    const formData = new FormData();

  
    formData.append('video', {
      uri: videoUri,
      type: 'video/mp4',
      name: 'user_video.mp4',
    });

   
    if (thumbnailUri) {
      formData.append('thumbnail', {
        uri: thumbnailUri,
        type: 'image/jpeg',
        name: 'thumbnail.jpg',
      });
    }

   
    formData.append('metadata', JSON.stringify(videoData));

    const response = await axios.post('/api/videos/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = (progressEvent.loaded / progressEvent.total) * 100;
          onProgress(progress);
        }
      },
    });

    return response.data;
  } catch (error) {
    console.error('Upload Error:', error);
    throw error.response?.data || error.message;
  }
},

  /**
   * Upload video with multipart/form-data (alternative method)
   * POST /api/videos/upload
   */
  uploadVideoMultipart: async (videoUri, onProgress) => {
    try {
      const formData = new FormData();
      formData.append('video', {
        uri: videoUri,
        type: 'video/mp4',
        name: 'video.mp4',
      });

      const response = await axios.post('/api/videos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = (progressEvent.loaded / progressEvent.total) * 100;
            onProgress(progress);
          }
        },
      });
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Create video record after successful upload
   * POST /api/videos
   */
  createVideo: async (videoData) => {
    try {
      const response = await axios.post('/api/videos', videoData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Upload custom thumbnail
   * POST /api/videos/:videoId/thumbnail
   */
  uploadThumbnail: async (videoId, thumbnailUri, onProgress) => {
    try {
      // Compress thumbnail first
      const compressedThumbnail = await manipulateAsync(
        thumbnailUri,
        [{ resize: { width: 720 } }],
        { compress: 0.8, format: SaveFormat.JPEG }
      );

      const formData = new FormData();
      formData.append('thumbnail', {
        uri: compressedThumbnail.uri,
        type: 'image/jpeg',
        name: 'thumbnail.jpg',
      });

      const response = await axios.post(`/api/videos/${videoId}/thumbnail`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = (progressEvent.loaded / progressEvent.total) * 100;
            onProgress(progress);
          }
        },
      });
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Update video metadata
   * PUT /api/videos/:videoId
   */
  updateVideo: async (videoId, updates) => {
    try {
      const response = await axios.put(`/api/videos/${videoId}`, updates);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // ============ HELPER FUNCTIONS ============

  /**
   * Generate thumbnail from video at specific time
   */
  generateThumbnail: async (videoUri, timeInSeconds = 1, quality = 0.8) => {
if (Platform.OS === 'web') {
    console.log("Thumbnail generation is not supported on Web. Using placeholder.");
    return null; 
  }
    try {
      const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
        time: timeInSeconds * 1000,
        quality,
      });
      return uri;
    } catch (error) {
      console.log('Error generating thumbnail:', error);
      return null;
    }
  },

  /**
   * Generate multiple thumbnails at different timestamps
   */
  generateMultipleThumbnails: async (videoUri, duration) => {
    try {
      const timestamps = [
        Math.floor(duration * 0.1), // 10%
        Math.floor(duration * 0.3), // 30%
        Math.floor(duration * 0.5), // 50%
        Math.floor(duration * 0.7), // 70%
        Math.floor(duration * 0.9), // 90%
      ];

      const thumbnails = await Promise.all(
        timestamps.map(async (time) => {
          const uri = await videoAPI.generateThumbnail(videoUri, time);
          return { uri, time };
        })
      );

      return thumbnails.filter(t => t.uri);
    } catch (error) {
      console.log('Error generating thumbnails:', error);
      return [];
    }
  },

  /**
   * Get video metadata (duration, size, dimensions)
   */
  getVideoMetadata: async (videoUri) => {
    try {
      const videoInfo = await FileSystem.getInfoAsync(videoUri);
      
      // Use expo-av to get duration
      const { getVideoInfo } = require('expo-av');
      const { durationMillis, width, height } = await getVideoInfo(videoUri);
      
      return {
        uri: videoUri,
        size: videoInfo.size,
        duration: Math.floor(durationMillis / 1000), // Convert to seconds
        width: width || 720,
        height: height || 1280,
      };
    } catch (error) {
      console.log('Error getting video metadata:', error);
      return null;
    }
  },

  /**
   * Compress video before upload
   */
  compressVideo: async (videoUri, options = {}) => {
    try {
      // You can integrate FFmpeg or other compression libraries here
      // For now, return original URI
      return videoUri;
    } catch (error) {
      console.log('Error compressing video:', error);
      return videoUri;
    }
  },

  /**
   * Trim video
   */
  trimVideo: async (videoUri, startTime, endTime) => {
    try {
      // This would use FFmpeg or expo-video-processing
      // For now, return original URI
      return videoUri;
    } catch (error) {
      console.log('Error trimming video:', error);
      return videoUri;
    }
  },

  /**
   * Add music to video
   */
  addMusic: async (videoUri, musicUri, startTime = 0) => {
    try {
      // This would use FFmpeg to mix audio
      // For now, return original URI
      return videoUri;
    } catch (error) {
      console.log('Error adding music:', error);
      return videoUri;
    }
  },

  /**
   * Apply filter to video
   */
  applyFilter: async (videoUri, filter) => {
    try {
      // This would use FFmpeg or video processing library
      // For now, return original URI
      return videoUri;
    } catch (error) {
      console.log('Error applying filter:', error);
      return videoUri;
    }
  },
};

export default videoAPI;