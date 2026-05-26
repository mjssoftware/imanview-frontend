import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  Easing,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const UploadProgress = ({ 
  visible, 
  progress, 
  stage, // 'uploading', 'processing', 'thumbnail', 'complete', 'error'
  errorMessage,
  onComplete,
}) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(progressAnim, {
        toValue: progress / 100,
        duration: 300,
        useNativeDriver: false,
      }).start();

      if (stage === 'processing' || stage === 'uploading') {
        Animated.loop(
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ).start();
      } else {
        rotateAnim.setValue(0);
      }
    }
  }, [visible, progress, stage]);

  const getStageIcon = () => {
    switch (stage) {
      case 'uploading':
        return 'upload-cloud';
      case 'processing':
        return 'film';
      case 'thumbnail':
        return 'image';
      case 'complete':
        return 'check-circle';
      case 'error':
        return 'alert-circle';
      default:
        return 'loader';
    }
  };

  const getStageColor = () => {
    switch (stage) {
      case 'complete':
        return COLORS.success;
      case 'error':
        return COLORS.error;
      default:
        return COLORS.primary;
    }
  };

  const getStageText = () => {
    switch (stage) {
      case 'uploading':
        return 'Uploading video...';
      case 'processing':
        return 'Processing video...';
      case 'thumbnail':
        return 'Generating thumbnail...';
      case 'complete':
        return 'Upload complete!';
      case 'error':
        return 'Upload failed';
      default:
        return 'Preparing...';
    }
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {}}
    >
      <View style={styles.container}>
        <View style={styles.content}>
          {/* Icon */}
          <Animated.View
            style={[
              styles.iconContainer,
              {
                backgroundColor: getStageColor() + '20',
                transform: stage === 'uploading' || stage === 'processing'
                  ? [{ rotate: spin }]
                  : [],
              },
            ]}
          >
            <Icon 
              name={getStageIcon()} 
              size={50} 
              color={getStageColor()} 
            />
          </Animated.View>

          {/* Stage Text */}
          <Text style={styles.stageText}>{getStageText()}</Text>

          {/* Progress Bar */}
          {stage !== 'complete' && stage !== 'error' && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      }),
                      backgroundColor: getStageColor(),
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{Math.round(progress)}%</Text>
            </View>
          )}

          {/* Error Message */}
          {stage === 'error' && (
            <Text style={styles.errorText}>{errorMessage}</Text>
          )}

          {/* Complete Message */}
          {stage === 'complete' && (
            <Text style={styles.completeText}>
              Your video has been uploaded successfully!
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '80%',
    maxWidth: 400,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  stageText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginBottom: SPACING.lg,
  },
  progressContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    minWidth: 45,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  completeText: {
    color: COLORS.success,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
});

export default UploadProgress;