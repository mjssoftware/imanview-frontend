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
import { format, isToday, isYesterday } from 'date-fns';

const ConversationItem = ({ conversation, onPress, isSelected }) => {
  const formatLastSeen = (date) => {
    if (!date) return '';
    const messageDate = new Date(date);
    if (isToday(messageDate)) {
      return format(messageDate, 'HH:mm');
    } else if (isYesterday(messageDate)) {
      return 'Yesterday';
    } else {
      return format(messageDate, 'dd/MM/yy');
    }
  };

  const getConversationName = () => {
    if (conversation.type === 'group') {
      return conversation.name;
    }
    return conversation.participants?.[0]?.name || 'User';
  };

  const getConversationAvatar = () => {
    if (conversation.type === 'group') {
      return conversation.avatar || 'https://via.placeholder.com/50';
    }
    return conversation.participants?.[0]?.avatar || 'https://via.placeholder.com/50';
  };

  const getLastMessagePreview = () => {
    const lastMessage = conversation.lastMessage;
    if (!lastMessage) return 'No messages yet';

    if (lastMessage.isDeleted) {
      return 'This message was deleted';
    }

    switch (lastMessage.type) {
      case 'image':
        return '📷 Photo';
      case 'video':
        return '🎥 Video';
      case 'audio':
        return '🎤 Voice message';
      case 'file':
        return `📎 ${lastMessage.fileName || 'File'}`;
      case 'call':
        return lastMessage.callType === 'video' ? '📹 Video call' : '📞 Audio call';
      default:
        return lastMessage.content;
    }
  };

  const getStatusIcon = () => {
    const lastMessage = conversation.lastMessage;
    if (!lastMessage || lastMessage.senderId !== conversation.participants?.[0]?.id) {
      return null;
    }

    switch (lastMessage.status) {
      case 'sent':
        return { name: 'check', color: COLORS.message.status.sent };
      case 'delivered':
        return { name: 'check-all', color: COLORS.message.status.delivered };
      case 'read':
        return { name: 'check-all', color: COLORS.message.status.read };
      default:
        return { name: 'clock', color: COLORS.message.status.sent };
    }
  };

  const statusIcon = getStatusIcon();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isSelected && styles.selectedContainer,
      ]}
      onPress={onPress}
    >
      <View style={styles.avatarContainer}>
        {conversation.type === 'group' ? (
          <View style={styles.groupAvatarContainer}>
            {conversation.participants?.slice(0, 2).map((p, index) => (
              <Image
                key={p.id}
                source={{ uri: p.avatar || 'https://via.placeholder.com/30' }}
                style={[
                  styles.groupAvatar,
                  index === 0 ? styles.groupAvatarFirst : styles.groupAvatarSecond,
                ]}
              />
            ))}
            {conversation.participants?.length > 2 && (
              <View style={styles.groupAvatarMore}>
                <Text style={styles.groupAvatarMoreText}>
                  +{conversation.participants.length - 2}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <Image
            source={{ uri: getConversationAvatar() }}
            style={styles.avatar}
          />
        )}

        {conversation.online && (
          <View style={styles.onlineIndicator} />
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {getConversationName()}
          </Text>
          <Text style={styles.time}>
            {formatLastSeen(conversation.updatedAt)}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.messagePreview}>
            {conversation.typing ? (
              <Text style={styles.typingText}>Typing...</Text>
            ) : (
              <>
                {statusIcon && (
                  <Icon
                    name={statusIcon.name}
                    size={14}
                    color={statusIcon.color}
                    style={styles.statusIcon}
                  />
                )}
                <Text
                  style={[
                    styles.lastMessage,
                    conversation.unreadCount > 0 && styles.unreadMessage,
                  ]}
                  numberOfLines={1}
                >
                  {getLastMessagePreview()}
                </Text>
              </>
            )}
          </View>

          <View style={styles.meta}>
            {conversation.pinned && (
              <Icon name="pin" size={14} color={COLORS.primary} />
            )}
            
            {conversation.muted && (
              <Icon name="bell-off" size={14} color={COLORS.textMuted} />
            )}

            {conversation.unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadCount}>
                  {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  selectedContainer: {
    backgroundColor: COLORS.surfaceLight,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  groupAvatarContainer: {
    width: 56,
    height: 56,
    position: 'relative',
  },
  groupAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.background,
    position: 'absolute',
  },
  groupAvatarFirst: {
    top: 0,
    left: 0,
  },
  groupAvatarSecond: {
    bottom: 0,
    right: 0,
  },
  groupAvatarMore: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  groupAvatarMoreText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  name: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  time: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusIcon: {
    marginRight: SPACING.xs,
  },
  lastMessage: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    flex: 1,
  },
  unreadMessage: {
    color: COLORS.text,
    fontWeight: '500',
  },
  typingText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primary,
    fontStyle: 'italic',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  unreadBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  unreadCount: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
});

export default ConversationItem;