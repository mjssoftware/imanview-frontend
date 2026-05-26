import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../../utils/theme';
import FollowButton from './FollowButton';

const ProfileHeader = ({ 
  profile, 
  isOwnProfile, 
  onEditPress,
  onSettingsPress,
  onFollowersPress,
  onFollowingPress,
  onMessagePress,
  stats 
}) => {
 
  const scrollY = new Animated.Value(0);
  const headerHeight = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [300, 150],
    extrapolate: 'clamp',
  });

  const avatarSize = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [100, 60],
    extrapolate: 'clamp',
  });

  const avatarTop = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [20, 10],
    extrapolate: 'clamp',
  });

  const nameSize = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [24, 18],
    extrapolate: 'clamp',
  });

  const infoOpacity = scrollY.interpolate({
    inputRange: [0, 150],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View style={[styles.container, { height: headerHeight }]}>
     

      {/* Profile Info */}
      <Animated.View 
        style={[
          styles.profileInfo,
          {
            top: avatarTop,
          }
        ]}
      >
        {/* Avatar */}
        <TouchableOpacity 
          style={styles.avatarContainer}
          onPress={isOwnProfile ? onEditPress : null}
          disabled={!isOwnProfile}
        >
          <Animated.Image 
            source={{ uri: profile?.avatar || 'https://via.placeholder.com/100' }}
            style={[
              styles.avatar,
              {
                width: avatarSize,
                height: avatarSize,
                borderRadius: Animated.divide(avatarSize, 2),
              }
            ]}
          />
          {isOwnProfile && (
            <View style={styles.editAvatarBadge}>
              <Icon name="camera" size={16} color={COLORS.text} />
            </View>
          )}
        </TouchableOpacity>

        {/* Name and Bio */}
        <Animated.View style={[styles.textInfo, { opacity: infoOpacity }]}>
          <Animated.Text style={[styles.name, { fontSize: nameSize }]}>
            {profile?.name || profile?.username}
          </Animated.Text>
          <Text style={styles.username}>@{profile?.username}</Text>
          
          {profile?.bio && (
            <Text style={styles.bio}>{profile.bio}</Text>
          )}

          {profile?.location && (
            <View style={styles.locationContainer}>
              <Icon name="map-pin" size={14} color={COLORS.textSecondary} />
              <Text style={styles.location}>{profile.location}</Text>
            </View>
          )}

          {profile?.website && (
            <TouchableOpacity style={styles.websiteContainer}>
              <Icon name="link" size={14} color={COLORS.primary} />
              <Text style={styles.website}>{profile.website}</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => onFollowersPress(profile?.id)}
          >
            <Text style={styles.statNumber}>{stats?.videos || 0}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => onFollowersPress(profile?.id)}
          >
            <Text style={styles.statNumber}>{stats?.followers || 0}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => onFollowingPress(profile?.id)}
          >
            <Text style={styles.statNumber}>{stats?.following || 0}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {isOwnProfile ? (
            <>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={onEditPress}
              >
                <Icon name="edit-2" size={18} color={COLORS.text} />
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.settingsButton}
                onPress={onSettingsPress}
              >
                <Icon name="settings" size={18} color={COLORS.text} />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <FollowButton 
                userId={profile?.id}
                initialIsFollowing={profile?.isFollowing}
               onFollowChange={onFollowChange}
              />

              <TouchableOpacity 
                style={styles.messageButton}
                onPress={onMessagePress}
              >
                <Icon name="message-circle" size={18} color={COLORS.text} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: COLORS.background,
    height: 150,
  },
  profileInfo: {
    marginTop: 5,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatar: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...SHADOWS.medium,
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  textInfo: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  name: {
    color: COLORS.text,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  username: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.sm,
  },
  bio: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xl,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  location: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.xs,
  },
  websiteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  website: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: SPACING.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  actionButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: SPACING.sm,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.sm,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  editButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
  },
  settingsButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  messageButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ProfileHeader;