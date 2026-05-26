import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  TextInput,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { Camera } from 'expo-camera';
import { Video } from 'expo-av';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { usePremium } from '../../context/PremiumContext';
import { useAuth } from '../../context/AuthContext';
import LiveIndicator from './components/LiveIndicator';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';

const { width, height } = Dimensions.get('window');

const LiveStreamScreen = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [cameraType, setCameraType] = useState(Camera.Constants.Type.back);
  const [viewerCount, setViewerCount] = useState(0);
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState('');
  const [streamDuration, setStreamDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const cameraRef = useRef(null);
  const durationTimer = useRef(null);
  const commentsAnim = useRef(new Animated.Value(0)).current;
  const viewerCountAnim = useRef(new Animated.Value(1)).current;

  const { startLiveStream, endLiveStream } = usePremium();
  const { user } = useAuth();

  useEffect(() => {
    (async () => {
      const cameraPermission = await Camera.requestCameraPermissionsAsync();
      const audioPermission = await Camera.requestMicrophonePermissionsAsync();
      setHasPermission(
        cameraPermission.status === 'granted' &&
        audioPermission.status === 'granted'
      );
    })();

    // Simulate viewer count updates
    const viewerInterval = setInterval(() => {
      if (isLive) {
        setViewerCount(prev => prev + Math.floor(Math.random() * 10));
        Animated.sequence([
          Animated.spring(viewerCountAnim, {
            toValue: 1.3,
            useNativeDriver: true,
          }),
          Animated.spring(viewerCountAnim, {
            toValue: 1,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }, 5000);

    return () => {
      clearInterval(viewerInterval);
      if (durationTimer.current) {
        clearInterval(durationTimer.current);
      }
    };
  }, [isLive]);

  const startStream = async () => {
    try {
      setIsLive(true);
      setViewerCount(1); // Start with 1 viewer (yourself)
      
      // Start duration timer
      durationTimer.current = setInterval(() => {
        setStreamDuration(prev => prev + 1);
      }, 1000);

      // Simulate comments
      setTimeout(() => {
        addMockComment('Welcome to the stream! 🎉');
      }, 2000);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      await startLiveStream();
    } catch (error) {
      Alert.alert('Error', 'Failed to start stream');
    }
  };

  const endStream = async () => {
    Alert.alert(
      'End Live Stream',
      'Are you sure you want to end your live stream?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Stream',
          onPress: async () => {
            setIsLive(false);
            clearInterval(durationTimer.current);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await endLiveStream();
            navigation.goBack();
          },
          style: 'destructive',
        },
      ]
    );
  };

  const toggleCamera = () => {
    setCameraType(prev =>
      prev === Camera.Constants.Type.back
        ? Camera.Constants.Type.front
        : Camera.Constants.Type.back
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const addMockComment = (text) => {
    const newComment = {
      id: Date.now(),
      userId: 'mock',
      username: 'viewer_' + Math.floor(Math.random() * 1000),
      avatar: 'https://via.placeholder.com/30',
      message: text,
      timestamp: new Date().toLocaleTimeString(),
    };
    setComments(prev => [newComment, ...prev].slice(0, 50));
    
    Animated.spring(commentsAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start(() => commentsAnim.setValue(0));
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    const newComment = {
      id: Date.now(),
      userId: user?.id,
      username: user?.username || 'You',
      avatar: user?.avatar || 'https://via.placeholder.com/30',
      message: message,
      timestamp: new Date().toLocaleTimeString(),
      isOwn: true,
    };

    setComments(prev => [newComment, ...prev].slice(0, 50));
    setMessage('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderComment = ({ item }) => (
    <View style={[styles.commentItem, item.isOwn && styles.ownComment]}>
      <Image source={{ uri: item.avatar }} style={styles.commentAvatar} />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUsername}>{item.username}</Text>
          <Text style={styles.commentTime}>{item.timestamp}</Text>
        </View>
        <Text style={styles.commentMessage}>{item.message}</Text>
      </View>
    </View>
  );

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
        <TouchableOpacity style={styles.permissionButton} onPress={() => navigation.goBack()}>
          <Text style={styles.permissionButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera Preview */}
      {!isLive ? (
        <View style={styles.previewContainer}>
          <Camera
            ref={cameraRef}
            style={styles.camera}
            type={cameraType}
            ratio="16:9"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.previewOverlay}
          >
            <View style={styles.previewHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => navigation.goBack()}
              >
                <Icon name="x" size={24} color={COLORS.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.flipButton}
                onPress={toggleCamera}
              >
                <Icon name="refresh-cw" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.previewContent}>
              <Text style={styles.previewTitle}>Go Live</Text>
              <Text style={styles.previewSubtitle}>
                Connect with your audience in real-time
              </Text>

              <TouchableOpacity
                style={styles.startButton}
                onPress={startStream}
              >
                <LinearGradient
                  colors={[COLORS.error, COLORS.error + 'cc']}
                  style={styles.startButtonGradient}
                >
                  <Icon name="video" size={24} color={COLORS.text} />
                  <Text style={styles.startButtonText}>Start Live Stream</Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.previewTips}>
                <Text style={styles.tipsTitle}>Tips for a great stream:</Text>
                <Text style={styles.tipText}>• Good lighting helps engagement</Text>
                <Text style={styles.tipText}>• Interact with your viewers</Text>
                <Text style={styles.tipText}>• Plan your content beforehand</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      ) : (
        <View style={styles.liveContainer}>
          <Camera
            ref={cameraRef}
            style={styles.camera}
            type={cameraType}
            ratio="16:9"
          />

          {/* Live Overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.liveOverlay}
          >
            {/* Top Bar */}
            <View style={styles.liveHeader}>
              <View style={styles.liveInfo}>
                <LiveIndicator />
                <Animated.View
                  style={[
                    styles.viewerBadge,
                    { transform: [{ scale: viewerCountAnim }] },
                  ]}
                >
                  <Icon name="eye" size={14} color={COLORS.text} />
                  <Text style={styles.viewerCount}>{viewerCount}</Text>
                </Animated.View>
                <View style={styles.durationBadge}>
                  <Icon name="clock" size={14} color={COLORS.text} />
                  <Text style={styles.duration}>{formatDuration(streamDuration)}</Text>
                </View>
              </View>

              <View style={styles.liveActions}>
                <TouchableOpacity
                  style={styles.liveActionButton}
                  onPress={() => setIsMuted(!isMuted)}
                >
                  <Icon
                    name={isMuted ? 'mic-off' : 'mic'}
                    size={20}
                    color={COLORS.text}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.liveActionButton}
                  onPress={toggleCamera}
                >
                  <Icon name="refresh-cw" size={20} color={COLORS.text} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.liveActionButton, styles.endButton]}
                  onPress={endStream}
                >
                  <Icon name="square" size={20} color={COLORS.text} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Comments Section */}
            <Animated.View
              style={[
                styles.commentsSection,
                {
                  transform: [{
                    translateY: commentsAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -10],
                    }),
                  }],
                },
              ]}
            >
              <FlatList
                data={comments}
                renderItem={renderComment}
                keyExtractor={item => item.id.toString()}
                inverted
                showsVerticalScrollIndicator={false}
              />
            </Animated.View>

            {/* Comment Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Say something..."
                placeholderTextColor={COLORS.textMuted}
                value={message}
                onChangeText={setMessage}
                onSubmitEditing={sendMessage}
              />
              <TouchableOpacity
                style={[styles.sendButton, !message && styles.sendButtonDisabled]}
                onPress={sendMessage}
                disabled={!message}
              >
                <Icon
                  name="send"
                  size={20}
                  color={message ? COLORS.primary : COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  previewContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  previewOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    paddingTop: SPACING.xl * 2,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flipButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContent: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  previewTitle: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  previewSubtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  startButton: {
    width: '100%',
    marginBottom: SPACING.xl,
  },
  startButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: 30,
    gap: SPACING.sm,
  },
  startButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
  previewTips: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: SPACING.lg,
    borderRadius: 16,
    width: '100%',
  },
  tipsTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  tipText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  liveContainer: {
    flex: 1,
  },
  liveOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  liveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    paddingTop: SPACING.xl * 2,
  },
  liveInfo: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  viewerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 15,
    gap: SPACING.xs,
  },
  viewerCount: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 15,
    gap: SPACING.xs,
  },
  duration: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  liveActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  liveActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  endButton: {
    backgroundColor: COLORS.error,
  },
  commentsSection: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING.md,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: SPACING.sm,
    borderRadius: 12,
    maxWidth: '80%',
  },
  ownComment: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary + '80',
  },
  commentAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: SPACING.sm,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  commentUsername: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  commentTime: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  commentMessage: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

export default LiveStreamScreen;