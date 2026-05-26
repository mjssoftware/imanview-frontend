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

const ReplyPreview = ({ replyTo, onCancel }) => {
  if (!replyTo) return null;

  const getMessagePreview = () => {
    switch (replyTo.type) {
      case 'image':
        return '📷 Photo';
      case 'video':
        return '🎥 Video';
      case 'audio':
        return '🎤 Voice message';
      case 'file':
        return `📎 ${replyTo.fileName || 'File'}`;
      default:
        return replyTo.content;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.replyBar} />
      
      <View style={styles.replyContent}>
        <View style={styles.replyHeader}>
          <Icon name="corner-up-left" size={14} color={COLORS.primary} />
          <Text style={styles.replyLabel}>Replying to</Text>
          <Text style={styles.replyName}>{replyTo.senderName}</Text>
        </View>

        <View style={styles.messagePreview}>
          {replyTo.type === 'image' && (
            <Image source={{ uri: replyTo.content }} style={styles.previewImage} />
          )}
          
          <Text style={styles.replyText} numberOfLines={1}>
            {getMessagePreview()}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
        <Icon name="x" size={20} color={COLORS.textMuted} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  replyBar: {
    width: 4,
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    marginRight: SPACING.sm,
  },
  replyContent: {
    flex: 1,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    gap: SPACING.xs,
  },
  replyLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  replyName: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  previewImage: {
    width: 30,
    height: 30,
    borderRadius: 4,
  },
  replyText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    flex: 1,
  },
  cancelButton: {
    padding: SPACING.sm,
  },
});

export default ReplyPreview;