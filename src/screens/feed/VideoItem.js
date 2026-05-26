import React, { useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
   Platform,
  Animated,
} from 'react-native';
import VideoPlayer from './VideoPlayer';
import VideoActions from './components/VideoActions';
import VideoInfo from './components/VideoInfo';
import { useVideo } from '../../context/VideoContext';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../utils/theme';

const { width, height } = Dimensions.get('window');

const VideoItem = ({ 
  video, 
  isActive,
  onPlaybackStatusChange,
  onError,
}) => {
  const navigation = useNavigation();
  const { 
    registerVideoRef,
    likeVideo,
    unlikeVideo,
    bookmarkVideo,
    removeBookmark,
    shareVideo,
    viewVideo,
    videoStats,
  } = useVideo();

  const videoRef = useRef(null);
  const stats = videoStats[video.id] || video.stats || {};
  const lastTap = useRef(0);

  useEffect(() => {
    if (videoRef.current) {
      registerVideoRef(video.id, videoRef.current);
    }
  }, [video.id]);

  useEffect(() => {
    if (isActive) {
      viewVideo(video.id);
    }
  }, [isActive]);

  const handleLike = (videoId, liked) => {
    if (liked) {
      likeVideo(videoId);
    } else {
      unlikeVideo(videoId);
    }
  };

  const handleBookmark = (videoId, bookmarked) => {
    if (bookmarked) {
      bookmarkVideo(videoId);
    } else {
      removeBookmark(videoId);
    }
  };

  const handleShare = (videoId) => {
    shareVideo(videoId);
    // You can also open native share sheet here
  };

  const handleComment = (videoId) => {
    navigation.navigate('Comments', { videoId, video });
  };

  const handleUserPress = () => {
    navigation.navigate('Profile', { userId: video.userId });
  };

  const handleSoundPress = () => {
    // Navigate to sound page
  };

  const handleCaptionPress = () => {
    // Expand caption or navigate
  };

  const handleVideoPress = () => {
     const now = Date.now();
     const DOUBLE_PRESS_DELAY = 300;

     if (videoRef.current) {
      // Video controls will show via VideoPlayer's own handling
     }
    if (now - lastTap.current < DOUBLE_PRESS_DELAY) {

    if (!stats.isLiked) {
      handleLike(video.id, true);
    }
   // እዚህ ጋር ያንን የልብ አኒሜሽን Trigger ማድረግ ትችላለህ
   } else {
   
    togglePlayPause();
  }
  lastTap.current = now;
  };

  return (
    <TouchableOpacity 
      style={styles.container}
      activeOpacity={1}
      onPress={handleVideoPress}
    >
      <VideoPlayer
        ref={videoRef}
        videoUrl={video.videoUrl}
        thumbnailUrl={video.thumbnailUrl}
        isActive={isActive}
        onPlaybackStatusChange={onPlaybackStatusChange}
        onError={onError}
        style={styles.video}
      />

      {/* Right Side Actions */}
      <VideoActions
        videoId={video.id}
        stats={stats}
        onLike={handleLike}
        onComment={handleComment}
        onShare={handleShare}
        onBookmark={handleBookmark}
        onProfile={handleUserPress}
      />

      {/* Left Side Info */}
      <VideoInfo
        video={video}
        onUserPress={handleUserPress}
        onSoundPress={handleSoundPress}
        onCaptionPress={handleCaptionPress}
      />
   
  {/*  <View style={styles.progressBarContainer}>
     <Animated.View 
       style={[
       styles.progressBar, 
    { width: progressPercentage + '%' }
    ]} 
  />
</View>*/}
 </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: Platform.OS === 'web' ? '100%' : width,
    height: Platform.OS === 'web' ? '100%' : height,
    backgroundColor: COLORS.background,
    justifyContent: 'center', 
  },
  video: {
    aspectRatio: 9 / 16, 
    height: '100%',
    alignSelf: 'center',
  },
progressBarContainer: {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: 2,
  backgroundColor: 'rgba(255,255,255,0.2)',
},
progressBar: {
  height: '100%',
  backgroundColor: COLORS.primary, 
},
});

export default VideoItem;