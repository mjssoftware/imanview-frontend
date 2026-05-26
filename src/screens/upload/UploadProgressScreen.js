import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../utils/theme';
import { useVideo } from '../../context/VideoContext';

const UploadProgressScreen = ({ navigation, route }) => {
  const { uploadId, videoData } = route.params;
  const { uploads } = useVideo();
  
 
  const currentUpload = uploads[uploadId] || { progress: 0, status: 'uploading' };

  const rotateAnim = new Animated.Value(0);
  const progressAnim = new Animated.Value(0);

  useEffect(() => {
   
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  useEffect(() => {
   
    Animated.timing(progressAnim, {
      toValue: currentUpload.progress / 100,
      duration: 500,
      useNativeDriver: false,
    }).start();

   
    if (currentUpload.status === 'complete' && currentUpload.progress === 100) {
      setTimeout(() => {
        navigation.replace('UploadComplete', { videoData });
      }, 1000);
    }
  }, [currentUpload.progress, currentUpload.status]);

  const getStageIcon = () => {
    switch (currentUpload.status) {
      case 'uploading': return 'upload-cloud';
      case 'thumbnail': return 'image';
      case 'complete': return 'check-circle';
      case 'error': return 'alert-circle';
    default: return 'loader';
    }
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Animated Icon */}
        <Animated.View
          style={[
            styles.iconContainer,
            {
              transform: currentUpload.status !== 'complete' ? [{ rotate: spin }] : [],
              backgroundColor: (currentUpload.status === 'complete' ? COLORS.success : COLORS.primary) + '20',
            },
          ]}
        >
          <Icon
            name={getStageIcon()}
            size={60}
            color={currentUpload.status === 'complete' ? COLORS.success : COLORS.primary}
          />
        </Animated.View>

        <Text style={styles.stageText}>
          {currentUpload.status === 'complete' ? 'Upload Complete!' : 'Uploading video...'}
        </Text>

        {/* Progress Bar */}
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
                  backgroundColor: currentUpload.status === 'complete' ? COLORS.success : COLORS.primary,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>{Math.round(currentUpload.progress)}%</Text>
        </View>

        {/* Stages Detail UI */}
        <View style={styles.stagesContainer}>
          <View style={styles.stageItem}>
             <Icon name="upload-cloud" size={16} color={currentUpload.progress > 0 ? COLORS.primary : COLORS.textMuted} />
             <Text style={[styles.stageItemText, currentUpload.progress > 0 && styles.stageItemActive]}>Upload</Text>
          </View>

          <View style={[styles.stageConnector, currentUpload.progress > 80 && { backgroundColor: COLORS.success }]} />

          <View style={styles.stageItem}>
             <Icon name="image" size={16} color={currentUpload.progress > 80 ? COLORS.primary : COLORS.textMuted} />
             <Text style={[styles.stageItemText, currentUpload.progress > 80 && styles.stageItemActive]}>Thumb</Text>
          </View>
        </View>

        <Text style={styles.infoText}>Please keep the app open during the process.</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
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
    marginBottom: SPACING.xl,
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
  stagesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  stageItem: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  stageItemText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
  stageItemActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  stageItemComplete: {
    color: COLORS.success,
  },
  stageConnector: {
    width: 30,
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.xs,
  },
  infoText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    textAlign: 'center',
  },
});

export default UploadProgressScreen;