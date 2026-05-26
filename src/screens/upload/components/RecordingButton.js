import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { COLORS, SPACING } from '../../../utils/theme';

const RecordingButton = ({
  isRecording,
  onStartPress,
  onStopPress,
  maxDuration,
  currentDuration,
}) => {
  const [buttonSize] = useState(new Animated.Value(1));
  const [ringScale] = useState(new Animated.Value(1));
  const [ringOpacity] = useState(new Animated.Value(0.5));
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isRecording) {
      // Start recording animations
      Animated.spring(buttonSize, {
        toValue: 0.8,
        friction: 3,
        useNativeDriver: true,
      }).start();

      // Start ring pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(ringScale, {
              toValue: 1.5,
              duration: 1000,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(ringOpacity, {
              toValue: 0,
              duration: 1000,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(ringScale, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacity, {
            toValue: 0.5,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Animate progress ring
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: maxDuration * 1000,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();

    } else {
      // Reset animations
      Animated.spring(buttonSize, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();

      ringScale.setValue(1);
      ringOpacity.setValue(0.5);
      progressAnim.setValue(0);
    }
  }, [isRecording]);

  const handlePress = () => {
    if (isRecording) {
      onStopPress();
    } else {
      onStartPress();
    }
  };

  // Calculate progress circle
  const progressStyle = {
    transform: [
      {
        rotate: progressAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '360deg'],
        }),
      },
    ],
  };

  return (
    <View style={styles.container}>
      {/* Pulsing Ring */}
      {!isRecording && (
        <Animated.View
          style={[
            styles.ring,
            {
              transform: [{ scale: ringScale }],
              opacity: ringOpacity,
            },
          ]}
        />
      )}

      {/* Progress Ring */}
      {isRecording && (
        <Animated.View style={[styles.progressRing, progressStyle]}>
          <View style={styles.progressInner} />
        </Animated.View>
      )}

      {/* Record Button */}
      <Animated.View
        style={[
          styles.buttonContainer,
          {
            transform: [{ scale: buttonSize }],
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.button, isRecording && styles.buttonRecording]}
          onPress={handlePress}
          activeOpacity={0.7}
        >
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <View style={styles.recordingSquare} />
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonRecording: {
    backgroundColor: COLORS.primary,
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  recordingIndicator: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: COLORS.text,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingSquare: {
    width: 20,
    height: 20,
    backgroundColor: COLORS.error,
  },
  ring: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: COLORS.text,
    opacity: 0.5,
  },
  progressRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: COLORS.primary,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  progressInner: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: 'transparent',
    borderTopColor: COLORS.primary,
    borderRightColor: COLORS.primary,
  },
});

export default RecordingButton;