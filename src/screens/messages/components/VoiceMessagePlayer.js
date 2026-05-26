import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { Audio } from 'expo-av';
import Slider from '@react-native-community/slider';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const VoiceMessagePlayer = ({ audioUri, duration: initialDuration, isMine }) => {
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(initialDuration || 0);
  const [isPaused, setIsPaused] = useState(false);

  const soundRef = useRef(null);
  const positionAnim = useRef(new Animated.Value(0)).current;
  const waveAnimations = useRef(
    Array(20).fill(0).map(() => new Animated.Value(0))
  ).current;

  useEffect(() => {
    loadSound();

    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [audioUri]);

  useEffect(() => {
    if (isPlaying) {
      startWaveAnimation();
    } else {
      stopWaveAnimation();
    }
  }, [isPlaying]);

  const loadSound = async () => {
    try {
      setIsLoading(true);
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        { shouldPlay: false },
        onPlaybackStatusUpdate
      );
      setSound(newSound);
      soundRef.current = newSound;

      if (!initialDuration) {
        const status = await newSound.getStatusAsync();
        setDuration(status.durationMillis / 1000);
      }
    } catch (error) {
      console.log('Error loading sound:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis / 1000);
      positionAnim.setValue(status.positionMillis / (status.durationMillis || 1));
      
      if (status.didJustFinish) {
        setIsPlaying(false);
        setPosition(0);
        positionAnim.setValue(0);
        soundRef.current?.setPositionAsync(0);
      }
    }
  };

  const startWaveAnimation = () => {
    waveAnimations.forEach((anim, index) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 500 + index * 50,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.3,
            duration: 500 + index * 50,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  };

  const stopWaveAnimation = () => {
    waveAnimations.forEach(anim => {
      anim.stopAnimation();
      anim.setValue(0.3);
    });
  };

  const togglePlayback = async () => {
    if (!sound) return;

    if (isPlaying) {
      await sound.pauseAsync();
      setIsPlaying(false);
      setIsPaused(true);
    } else {
      if (position >= duration) {
        await sound.setPositionAsync(0);
        setPosition(0);
      }
      await sound.playAsync();
      setIsPlaying(true);
      setIsPaused(false);
    }
  };

  const handleSeek = async (value) => {
    if (sound) {
      const newPosition = value * duration * 1000;
      await sound.setPositionAsync(newPosition);
      setPosition(value * duration);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const renderWaveform = () => {
    return (
      <View style={styles.waveformContainer}>
        {waveAnimations.map((anim, index) => (
          <Animated.View
            key={index}
            style={[
              styles.waveBar,
              {
                height: anim.interpolate({
                  inputRange: [0.3, 1],
                  outputRange: [8, 25],
                }),
                backgroundColor: isMine ? COLORS.text : COLORS.primary,
                opacity: isPlaying ? 1 : 0.5,
              },
            ]}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={[styles.container, isMine && styles.myContainer]}>
      <TouchableOpacity
        style={[styles.playButton, isMine && styles.myPlayButton]}
        onPress={togglePlayback}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={COLORS.text} />
        ) : (
          <Icon
            name={isPlaying ? 'pause' : 'play'}
            size={16}
            color={isMine ? COLORS.text : COLORS.text}
          />
        )}
      </TouchableOpacity>

      <View style={styles.content}>
        {renderWaveform()}

        <View style={styles.controls}>
          <Text style={[styles.time, isMine && styles.myTime]}>
            {formatTime(position)}
          </Text>

          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={1}
            value={position / duration || 0}
            onSlidingComplete={handleSeek}
            minimumTrackTintColor={isMine ? COLORS.text : COLORS.primary}
            maximumTrackTintColor={isMine ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'}
            thumbTintColor={isMine ? COLORS.text : COLORS.primary}
          />

          <Text style={[styles.time, isMine && styles.myTime]}>
            {formatTime(duration)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '20',
    padding: SPACING.sm,
    borderRadius: 20,
    minWidth: 200,
  },
  myContainer: {
    backgroundColor: COLORS.primary,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  myPlayButton: {
    backgroundColor: COLORS.text,
  },
  content: {
    flex: 1,
  },
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 30,
    marginBottom: SPACING.xs,
  },
  waveBar: {
    width: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.primary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  time: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    minWidth: 35,
  },
  myTime: {
    color: COLORS.text,
  },
  slider: {
    flex: 1,
    height: 20,
  },
});

export default VoiceMessagePlayer;