import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Share,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useVideo } from '../../context/VideoContext';
import { useUser } from '../../context/UserContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const UploadCompleteScreen = ({ navigation, route }) => {
  const { videoData } = route.params;
  const { loadFeed } = useVideo();
  const { loadUserVideos } = useUser();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(checkAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, []);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out my new video on ImanView!`,
        url: videoData?.videoUrl || 'https://imanview.com',
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

const handleFinish = async () => {
  await loadFeed(true); 
  navigation.navigate('MainTabs', { screen: 'Feed' });
};

const handleGoProfile = async () => {
  await loadUserVideos(true); 
  navigation.navigate('MainTabs', { screen: 'Profile' });
};

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Animated.View
          style={[
            styles.checkmarkContainer,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.checkmarkCircle}>
            <Animated.View
              style={[
                styles.checkmark,
                {
                  transform: [{ scale: checkAnim }],
                },
              ]}
            >
              <Icon name="check" size={60} color={COLORS.text} />
            </Animated.View>
          </View>
        </Animated.View>

        <Text style={styles.title}>Upload Complete!</Text>
        <Text style={styles.subtitle}>
          Your video has been uploaded successfully
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>100%</Text>
            <Text style={styles.statLabel}>Uploaded</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>HD</Text>
            <Text style={styles.statLabel}>Quality</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>Public</Text>
            <Text style={styles.statLabel}>Privacy</Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.viewButton} onPress={handleShare}>
            <Icon name="share-2" size={20} color={COLORS.text} />
            <Text style={styles.viewButtonText}>Share</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={handleGoProfile}
          >
            <Icon name="user" size={20} color={COLORS.text} />
            <Text style={styles.profileButtonText}>Go to Profile</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.feedButton}
          onPress={handleFinish}
        >
          <Text style={styles.feedButtonText}>Back to Home</Text>
        </TouchableOpacity>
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
    alignItems: 'center',
    padding: SPACING.xl,
  },
  checkmarkContainer: {
    marginBottom: SPACING.xl,
  },
  checkmarkCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  viewButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    gap: SPACING.sm,
  },
  profileButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  feedButton: {
    paddingVertical: SPACING.md,
  },
  feedButtonText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
});

export default UploadCompleteScreen;