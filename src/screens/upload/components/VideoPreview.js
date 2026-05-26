import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Video } from 'expo-av';
import Slider from '@react-native-community/slider';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const { width, height } = Dimensions.get('window');

const VideoPreview = ({ 
  videoUri, 
  thumbnailUri, 
  onConfirm, 
  onRetake,
  onSelectThumbnail 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  
  const videoRef = useRef(null);
  const controlsTimeout = useRef(null);
  const controlsOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Auto hide controls after 3 seconds
    if (showControls) {
      if (controlsTimeout.current) {
        clearTimeout(controlsTimeout.current);
      }
      
      controlsTimeout.current = setTimeout(() => {
        setShowControls(false);
        Animated.timing(controlsOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }, 3000);
    }

    return () => {
      if (controlsTimeout.current) {
        clearTimeout(controlsTimeout.current);
      }
    };
  }, [showControls]);

  const togglePlayback = async () => {
    if (isPlaying) {
      await videoRef.current?.pauseAsync();
    } else {
      await videoRef.current?.playAsync();
    }
    setIsPlaying(!isPlaying);
    setShowControls(true);
  };

  const handleSeek = async (value) => {
    await videoRef.current?.setPositionAsync(value * 1000);
  };

  const handlePlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis / 1000);
      setDuration(status.durationMillis / 1000);
      setIsPlaying(status.isPlaying);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const toggleControls = () => {
    if (showControls) {
      setShowControls(false);
      Animated.timing(controlsOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      setShowControls(true);
      Animated.timing(controlsOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  return (
    <TouchableOpacity 
      style={styles.container}
      activeOpacity={1}
      onPress={toggleControls}
    >
      <Video
        ref={videoRef}
        source={{ uri: videoUri }}
        posterSource={{ uri: thumbnailUri }}
        posterStyle={styles.poster}
        usePoster={true}
        style={styles.video}
        resizeMode="cover"
        isMuted={isMuted}
        onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
      />

      {/* Controls Overlay */}
      <Animated.View 
        style={[
          styles.controls,
          { opacity: controlsOpacity }
        ]}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.topButton} onPress={onRetake}>
            <Icon name="x" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>
              {formatTime(duration)}
            </Text>
          </View>

          <TouchableOpacity style={styles.topButton} onPress={onConfirm}>
            <Icon name="check" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Center Play/Pause */}
        <TouchableOpacity style={styles.playButton} onPress={togglePlayback}>
          <Icon 
            name={isPlaying ? 'pause' : 'play'} 
            size={40} 
            color={COLORS.text} 
          />
        </TouchableOpacity>

        {/* Bottom Controls */}
        <View style={styles.bottomBar}>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={() => setIsMuted(!isMuted)}
          >
            <Icon 
              name={isMuted ? 'volume-x' : 'volume-2'} 
              size={20} 
              color={COLORS.text} 
            />
          </TouchableOpacity>

          <View style={styles.progressContainer}>
            <Text style={styles.timeText}>{formatTime(position)}</Text>
            <Slider
              style={styles.slider}
              value={position}
              minimumValue={0}
              maximumValue={duration}
              onSlidingComplete={handleSeek}
              minimumTrackTintColor={COLORS.primary}
              maximumTrackTintColor="rgba(255,255,255,0.3)"
              thumbTintColor={COLORS.primary}
            />
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>

          <TouchableOpacity 
            style={styles.controlButton}
            onPress={() => {
              // Open thumbnail selector
              onSelectThumbnail?.();
            }}
          >
            <Icon name="image" size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </Animated.View>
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
  poster: {
    resizeMode: 'cover',
  },
  controls: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  topBar: {
    position: 'absolute',
    top: SPACING.xl * 2,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  topButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
  },
  durationText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -30 }, { translateY: -30 }],
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  timeText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  slider: {
    flex: 1,
    height: 40,
  },
});

export default VideoPreview;