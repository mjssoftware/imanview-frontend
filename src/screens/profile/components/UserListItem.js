import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';
import FollowButton from './FollowButton';

const UserListItem = ({ 
  user, 
  showFollowButton = true,
  showRemoveButton = false,
  onPress,
  onRemove,
  relationship,
}) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Image
        source={{ uri: user.avatar || 'https://via.placeholder.com/60' }}
        style={styles.avatar}
      />

      <View style={styles.info}>
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{user.name}</Text>
          {user.isVerified && (
            <Icon name="check-circle" size={16} color={COLORS.primary} />
          )}
          {user.isPrivate && (
            <Icon name="lock" size={14} color={COLORS.textSecondary} />
          )}
        </View>

        <Text style={styles.username}>@{user.username}</Text>

        {user.bio && (
          <Text style={styles.bio} numberOfLines={2}>
            {user.bio}
          </Text>
        )}

        {relationship && (
          <View style={styles.relationship}>
            {relationship.isFollowing && (
              <View style={styles.relationshipBadge}>
                <Text style={styles.relationshipText}>Follows you</Text>
              </View>
            )}
            {relationship.isPending && (
              <View style={[styles.relationshipBadge, styles.pendingBadge]}>
                <Text style={styles.relationshipText}>Requested</Text>
              </View>
            )}
          </View>
        )}
      </View>

      <View style={styles.actions}>
        {showFollowButton && (
          <FollowButton
            userId={user.id}
            initialIsFollowing={user.isFollowing}
            initialIsPending={user.isPending}
            size="small"
          />
        )}

        {showRemoveButton && (
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => onRemove?.(user)}
          >
            <Icon name="x" size={20} color={COLORS.error} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: SPACING.md,
  },
  info: {
    flex: 1,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  name: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  username: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  bio: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    lineHeight: 18,
  },
  relationship: {
    flexDirection: 'row',
    marginTop: SPACING.xs,
  },
  relationshipBadge: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 12,
  },
  pendingBadge: {
    backgroundColor: COLORS.warning + '20',
  },
  relationshipText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  removeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default UserListItem;