import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from 'react-native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/Feather';
import Slider from '@react-native-community/slider';
import { COLORS } from '../../utils/theme';

const VideoPlayer = ({ 
  videoUrl, 
  thumbnailUrl,
  isActive,
  onPlaybackStatusChange,
  onError,
  style,
}) => {
  const [status, setStatus] = useState({
    isPlaying: false,
    isLoading: true,
    duration: 0,
    position: 0,
    isMuted: false,
    isBuffering: false,
  });
  
  const [showControls, setShowControls] = useState(false);
  const controlsOpacity = useRef(new Animated.Value(0)).current;
  const videoRef = useRef(null);
  const hideControlsTimeout = useRef(null);
  
  useEffect(() => {
    if (isActive) {
      playVideo();
    } else {
      pauseVideo();
    }
  }, [isActive]);

  const playVideo = () => {
    videoRef.current?.resume();
    setStatus(prev => ({ ...prev, isPlaying: true }));
    onPlaybackStatusChange?.(true);
  };

  const pauseVideo = () => {
    videoRef.current?.pause();
    setStatus(prev => ({ ...prev, isPlaying: false }));
    onPlaybackStatusChange?.(false);
  };

  const togglePlayback = () => {
    if (status.isPlaying) {
      pauseVideo();
    } else {
      playVideo();
    }
    showControlsTemporarily();
  };

  const toggleMute = () => {
    setStatus(prev => ({ ...prev, isMuted: !prev.isMuted }));
    showControlsTemporarily();
  };

  const handleSeek = (value) => {
    videoRef.current?.seek(value);
    setStatus(prev => ({ ...prev, position: value }));
  };

  const handleLoad = (data) => {
    setStatus(prev => ({
      ...prev,
      duration: data.duration,
      isLoading: false,
    }));
  };

  const handleProgress = (data) => {
    setStatus(prev => ({ ...prev, position: data.currentTime }));
  };

  const handleBuffer = ({ isBuffering }) => {
    setStatus(prev => ({ ...prev, isBuffering }));
  };

  const handleEnd = () => {
    setStatus(prev => ({ ...prev, isPlaying: false, position: 0 }));
    videoRef.current?.seek(0);
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    Animated.timing(controlsOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    if (hideControlsTimeout.current) {
      clearTimeout(hideControlsTimeout.current);
    }

    hideControlsTimeout.current = setTimeout(() => {
      Animated.timing(controlsOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => setShowControls(false));
    }, 3000);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      style={[styles.container, style]}
      onPress={showControlsTemporarily}
    >
      <Video
        ref={videoRef}
        source={{ uri: videoUrl }}
        poster={thumbnailUrl}
        posterResizeMode="cover"
        paused={!isActive}
        muted={status.isMuted}
        repeat={true}
        playsInline
        resizeMode="cover"
        onLoad={handleLoad}
        onProgress={handleProgress}
        onBuffer={handleBuffer}
        onError={onError}
        onEnd={handleEnd}
        style={styles.video}
        useNativeControls={false}
      />

      {/* Loading Indicator */}
      {(status.isLoading || status.isBuffering) && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {/* Controls Overlay */}
      {showControls && (
        <Animated.View style={[styles.controls, { opacity: controlsOpacity }]}>
          {/* Center Play/Pause Button */}
          <TouchableOpacity style={styles.centerButton} onPress={togglePlayback}>
            <Icon
              name={status.isPlaying ? 'pause' : 'play'}
              size={40}
              color={COLORS.text}
            />
          </TouchableOpacity>

          {/* Bottom Controls */}
          <View style={styles.bottomControls}>
            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <Text style={styles.timeText}>{formatTime(status.position)}</Text>
              <Slider
                style={styles.progressBar}
                minimumValue={0}
                maximumValue={status.duration}
                value={status.position}
                onSlidingComplete={handleSeek}
                minimumTrackTintColor={COLORS.primary}
                maximumTrackTintColor="rgba(255,255,255,0.3)"
                thumbTintColor={COLORS.primary}
              />
              <Text style={styles.timeText}>{formatTime(status.duration)}</Text>
            </View>

            {/* Mute Button */}
            <TouchableOpacity style={styles.muteButton} onPress={toggleMute}>
              <Icon
                name={status.isMuted ? 'volume-x' : 'volume-2'}
                size={20}
                color={COLORS.text}
              />
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  video: {
    flex: 1,
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  controls: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  centerButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  progressContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  progressBar: {
    flex: 1,
    height: 40,
  },
  timeText: {
    color: COLORS.text,
    fontSize: 12,
    marginHorizontal: 5,
  },
  muteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default VideoPlayer;