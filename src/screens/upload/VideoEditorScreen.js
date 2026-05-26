import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  PanResponder,
  Animated,
} from 'react-native';
import { Video } from 'expo-av';
import Slider from '@react-native-community/slider';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const { width } = Dimensions.get('window');

const VideoEditorScreen = ({ navigation, route }) => {
  const { videoUri, videoAsset, source } = route.params;
  
  const [videoDuration, setVideoDuration] = useState(videoAsset?.duration || 0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(videoDuration);
  const [isTrimming, setIsTrimming] = useState(false);
  
  const videoRef = useRef(null);
  const trimStartAnim = useRef(new Animated.Value(0)).current;
  const trimEndAnim = useRef(new Animated.Value(width - 60)).current;

  useEffect(() => {
    trimStartAnim.addListener(({ value }) => {
      const newTime = (value / (width - 60)) * videoDuration;
      setTrimStart(Math.min(newTime, trimEnd - 1));
    });

    trimEndAnim.addListener(({ value }) => {
      const newTime = (value / (width - 60)) * videoDuration;
      setTrimEnd(Math.max(newTime, trimStart + 1));
    });

    return () => {
      trimStartAnim.removeAllListeners();
      trimEndAnim.removeAllListeners();
    };
  }, [videoDuration, trimStart, trimEnd]);

  const trimStartPan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      setIsTrimming(true);
      if (isPlaying) {
        videoRef.current?.pauseAsync();
        setIsPlaying(false);
      }
    },
    onPanResponderMove: (_, gesture) => {
      const newX = Math.max(0, Math.min(gesture.moveX - 15, trimEndAnim._value - 20));
      trimStartAnim.setValue(newX);
    },
    onPanResponderRelease: () => {
      setIsTrimming(false);
      videoRef.current?.seekToAsync(trimStart * 1000);
    },
  });

  const trimEndPan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      setIsTrimming(true);
      if (isPlaying) {
        videoRef.current?.pauseAsync();
        setIsPlaying(false);
      }
    },
    onPanResponderMove: (_, gesture) => {
      const newX = Math.min(width - 60, Math.max(gesture.moveX - 15, trimStartAnim._value + 20));
      trimEndAnim.setValue(newX);
    },
    onPanResponderRelease: () => {
      setIsTrimming(false);
    },
  });

  const handlePlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setCurrentTime(status.positionMillis / 1000);
      
      if (status.positionMillis / 1000 >= trimEnd) {
        videoRef.current?.pauseAsync();
        videoRef.current?.setPositionAsync(trimStart * 1000);
        setIsPlaying(false);
      }
    }
  };

  const togglePlayback = async () => {
    if (isPlaying) {
      await videoRef.current?.pauseAsync();
    } else {
      await videoRef.current?.playAsync();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (value) => {
    const seekTime = trimStart + (value * (trimEnd - trimStart));
    videoRef.current?.setPositionAsync(seekTime * 1000);
  };

  const handleNext = () => {
    navigation.navigate('VideoDetails', {
      videoUri,
      trimStart,
      trimEnd,
      duration: videoDuration,
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Video</Text>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>Next</Text>
        </TouchableOpacity>
      </View>

      {/* Video Player */}
      <View style={styles.videoContainer}>
        <Video
          ref={videoRef}
          source={{ uri: videoUri }}
          style={styles.video}
          resizeMode="contain"
          shouldPlay={isPlaying}
          onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
        />

        {/* Play/Pause Button */}
        <TouchableOpacity style={styles.playButton} onPress={togglePlayback}>
          <Icon
            name={isPlaying ? 'pause' : 'play'}
            size={30}
            color={COLORS.text}
          />
        </TouchableOpacity>
      </View>

      {/* Timeline */}
      <View style={styles.timelineContainer}>
        <View style={styles.timeline}>
          {/* Video Frames Placeholder */}
          <View style={styles.framesContainer}>
            {Array(10).fill(0).map((_, i) => (
              <View key={i} style={styles.frame} />
            ))}
          </View>

          {/* Trim Handles */}
          <Animated.View
            style={[
              styles.trimHandle,
              styles.trimHandleLeft,
              { left: trimStartAnim },
            ]}
            {...trimStartPan.panHandlers}
          >
            <View style={styles.handleLine} />
          </Animated.View>

          <Animated.View
            style={[
              styles.trimHandle,
              styles.trimHandleRight,
              { left: trimEndAnim },
            ]}
            {...trimEndPan.panHandlers}
          >
            <View style={styles.handleLine} />
          </Animated.View>

          {/* Selected Range */}
          <Animated.View
            style={[
              styles.selectedRange,
              {
                left: trimStartAnim,
                width: Animated.subtract(trimEndAnim, trimStartAnim),
              },
            ]}
          />

          {/* Current Position Indicator */}
          {!isTrimming && (
            <View
              style={[
                styles.positionIndicator,
                {
                  left: (currentTime - trimStart) / (trimEnd - trimStart) * (width - 60) + 30,
                },
              ]}
            />
          )}
        </View>

        {/* Time Labels */}
        <View style={styles.timeLabels}>
          <Text style={styles.timeText}>{formatTime(trimStart)}</Text>
          <Text style={styles.timeText}>{formatTime(trimEnd)}</Text>
        </View>

        {/* Trim Info */}
        <Text style={styles.trimInfo}>
          Selected: {formatTime(trimEnd - trimStart)}
        </Text>
      </View>

      {/* Seek Slider */}
      <View style={styles.sliderContainer}>
        <Slider
          style={styles.slider}
          value={(currentTime - trimStart) / (trimEnd - trimStart) || 0}
          onSlidingComplete={handleSeek}
          minimumTrackTintColor={COLORS.primary}
          maximumTrackTintColor={COLORS.border}
          thumbTintColor={COLORS.primary}
        />
        <View style={styles.sliderLabels}>
          <Text style={styles.sliderTime}>{formatTime(currentTime)}</Text>
          <Text style={styles.sliderTime}>{formatTime(trimEnd - trimStart)}</Text>
        </View>
      </View>

      {/* Edit Options */}
      <View style={styles.editOptions}>
        <TouchableOpacity style={styles.editOption}>
          <Icon name="volume-2" size={24} color={COLORS.text} />
          <Text style={styles.editOptionText}>Audio</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.editOption}>
          <Icon name="film" size={24} color={COLORS.text} />
          <Text style={styles.editOptionText}>Filters</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.editOption}>
          <Icon name="type" size={24} color={COLORS.text} />
          <Text style={styles.editOptionText}>Text</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.editOption}>
          <Icon name="music" size={24} color={COLORS.text} />
          <Text style={styles.editOptionText}>Music</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  nextButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  nextButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  videoContainer: {
    height: 300,
    backgroundColor: COLORS.black,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  playButton: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineContainer: {
    padding: SPACING.lg,
  },
  timeline: {
    height: 60,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  framesContainer: {
    flexDirection: 'row',
    height: '100%',
  },
  frame: {
    flex: 1,
    backgroundColor: COLORS.surfaceLight,
    marginHorizontal: 1,
  },
  trimHandle: {
    position: 'absolute',
    top: 0,
    width: 30,
    height: '100%',
    backgroundColor: COLORS.primary,
    opacity: 0.3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trimHandleLeft: {
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
  },
  trimHandleRight: {
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
  },
  handleLine: {
    width: 2,
    height: '80%',
    backgroundColor: COLORS.text,
  },
  selectedRange: {
    position: 'absolute',
    top: 0,
    height: '100%',
    backgroundColor: COLORS.primary,
    opacity: 0.2,
  },
  positionIndicator: {
    position: 'absolute',
    top: 0,
    width: 2,
    height: '100%',
    backgroundColor: COLORS.text,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  timeText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  trimInfo: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    textAlign: 'center',
  },
  sliderContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderTime: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  editOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  editOption: {
    alignItems: 'center',
  },
  editOptionText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
  },
});

export default VideoEditorScreen;