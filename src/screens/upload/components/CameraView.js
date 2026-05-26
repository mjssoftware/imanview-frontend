import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { Camera } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';
import RecordingButton from './RecordingButton';

const { width, height } = Dimensions.get('window');

const CameraView = ({ 
  onVideoRecorded,
  onClose,
  onSelectFromGallery,
  maxDuration = 60, // 60 seconds max
  minDuration = 3, // 3 seconds min
}) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [cameraType, setCameraType] = useState(Camera.Constants.Type.back);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [flashMode, setFlashMode] = useState(Camera.Constants.FlashMode.off);
  const [zoom, setZoom] = useState(0);
  
  const cameraRef = useRef(null);
  const recordingTimer = useRef(null);
  const zoomAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    (async () => {
      const cameraPermission = await Camera.requestCameraPermissionsAsync();
      const audioPermission = await Camera.requestMicrophonePermissionsAsync();
      const mediaPermission = await MediaLibrary.requestPermissionsAsync();
      
      setHasPermission(
        cameraPermission.status === 'granted' &&
        audioPermission.status === 'granted'
      );
    })();
  }, []);

  useEffect(() => {
    return () => {
      if (recordingTimer.current) {
        clearInterval(recordingTimer.current);
      }
    };
  }, []);

  const startRecording = async () => {
    if (!cameraRef.current) return;

    setIsRecording(true);
    setRecordingDuration(0);

    // Start duration timer
    recordingTimer.current = setInterval(() => {
      setRecordingDuration(prev => {
        if (prev >= maxDuration) {
          stopRecording();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);

    try {
      const video = await cameraRef.current.recordAsync({
        maxDuration,
        quality: Camera.Constants.VideoQuality['720p'],
      });

      if (video) {
        onVideoRecorded(video.uri);
      }
    } catch (error) {
      console.log('Error recording video:', error);
      setIsRecording(false);
      clearInterval(recordingTimer.current);
    }
  };

  const stopRecording = async () => {
    if (!cameraRef.current || !isRecording) return;

    setIsRecording(false);
    clearInterval(recordingTimer.current);

    try {
      await cameraRef.current.stopRecording();
    } catch (error) {
      console.log('Error stopping recording:', error);
    }
  };

  const toggleCameraType = () => {
    setCameraType(prev =>
      prev === Camera.Constants.Type.back
        ? Camera.Constants.Type.front
        : Camera.Constants.Type.back
    );
  };

  const toggleFlash = () => {
    setFlashMode(prev =>
      prev === Camera.Constants.FlashMode.off
        ? Camera.Constants.FlashMode.torch
        : Camera.Constants.FlashMode.off
    );
  };

  const handleZoom = (direction) => {
    setZoom(prev => {
      const newZoom = direction === 'in' 
        ? Math.min(prev + 0.1, 1)
        : Math.max(prev - 0.1, 0);
      
      Animated.spring(zoomAnim, {
        toValue: newZoom,
        useNativeDriver: false,
      }).start();

      return newZoom;
    });
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Requesting camera permissions...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>No access to camera</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={onClose}>
          <Text style={styles.permissionButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={cameraType}
        flashMode={flashMode}
        zoom={zoom}
        ratio="16:9"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={onClose}>
            <Icon name="x" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerButton} onPress={toggleFlash}>
              <Icon 
                name={flashMode === Camera.Constants.FlashMode.torch ? 'zap' : 'zap-off'} 
                size={24} 
                color={COLORS.text} 
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.headerButton} onPress={toggleCameraType}>
              <Icon name="refresh-cw" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Duration Indicator */}
        {isRecording && (
          <View style={styles.durationContainer}>
            <View style={styles.durationBadge}>
              <View style={styles.recordingDot} />
              <Text style={styles.durationText}>
                {formatDuration(recordingDuration)}
              </Text>
            </View>
          </View>
        )}

        {/* Zoom Indicator */}
        {zoom > 0 && (
          <View style={styles.zoomContainer}>
            <Text style={styles.zoomText}>{Math.round(zoom * 100)}%</Text>
          </View>
        )}

        {/* Bottom Controls */}
        <View style={styles.bottomContainer}>
          {/* Gallery Button */}
          <TouchableOpacity 
            style={styles.galleryButton}
            onPress={onSelectFromGallery}
          >
            <Icon name="image" size={24} color={COLORS.text} />
            <Text style={styles.galleryButtonText}>Gallery</Text>
          </TouchableOpacity>

          {/* Recording Button */}
          <RecordingButton
            isRecording={isRecording}
            onStartPress={startRecording}
            onStopPress={stopRecording}
            maxDuration={maxDuration}
            currentDuration={recordingDuration}
          />

          {/* Zoom Controls */}
          <View style={styles.zoomControls}>
            <TouchableOpacity 
              style={styles.zoomButton}
              onPress={() => handleZoom('out')}
              disabled={zoom <= 0}
            >
              <Icon name="minus" size={20} color={zoom <= 0 ? COLORS.textMuted : COLORS.text} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.zoomButton}
              onPress={() => handleZoom('in')}
              disabled={zoom >= 1}
            >
              <Icon name="plus" size={20} color={zoom >= 1 ? COLORS.textMuted : COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>
      </Camera>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  camera: {
    flex: 1,
  },
  message: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
  permissionButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 25,
    marginTop: SPACING.lg,
    alignSelf: 'center',
  },
  permissionButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  header: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    zIndex: 10,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  durationContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 110 : 90,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 30,
    gap: SPACING.sm,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.error,
  },
  durationText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  zoomContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 180 : 160,
    left: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 15,
    zIndex: 10,
  },
  zoomText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    zIndex: 10,
  },
  galleryButton: {
    alignItems: 'center',
  },
  galleryButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    marginTop: SPACING.xs,
  },
  zoomControls: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default CameraView;