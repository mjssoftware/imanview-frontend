import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../../utils/theme';
import { useAuth } from '../../../context/AuthContext';
import { useMessages } from '../../../context/MessagesContext';
import { format } from 'date-fns';

const MessageBubble = ({ message, isGroup, showAvatar, onReply, onEdit, onDelete }) => {
  const { user } = useAuth();
  const { reactToMessage } = useMessages();
  const [showActions, setShowActions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  
  const isMine = message.senderId === user?.id;
  
  const getStatusIcon = () => {
    switch (message.status) {
      case 'sent':
        return 'check';
      case 'delivered':
        return 'check-all';
      case 'read':
        return 'check-all';
      default:
        return 'clock';
    }
  };

  const getStatusColor = () => {
    switch (message.status) {
      case 'sent':
        return COLORS.message.status.sent;
      case 'delivered':
        return COLORS.message.status.delivered;
      case 'read':
        return COLORS.message.status.read;
      default:
        return COLORS.message.status.sent;
    }
  };

  const handleLongPress = () => {
    setShowActions(true);
  };

  const handleReact = (emoji) => {
    reactToMessage(message.id, emoji);
    setShowReactions(false);
    setShowActions(false);
  };

  const renderMessageContent = () => {
    if (message.isDeleted) {
      return (
        <View style={styles.deletedMessage}>
          <Icon name="slash" size={16} color={COLORS.textMuted} />
          <Text style={styles.deletedText}>{message.content}</Text>
        </View>
      );
    }

    switch (message.type) {
      case 'text':
        return <Text style={[styles.messageText, isMine && styles.myMessageText]}>{message.content}</Text>;
      
      case 'image':
        return (
          <TouchableOpacity style={styles.imageContainer}>
            <Image source={{ uri: message.content }} style={styles.image} />
          </TouchableOpacity>
        );
      
      case 'video':
        return (
          <View style={styles.videoContainer}>
            <Image source={{ uri: message.thumbnail }} style={styles.videoThumbnail} />
            <View style={styles.playButton}>
              <Icon name="play" size={24} color={COLORS.text} />
            </View>
          </View>
        );
      
      case 'audio':
        return (
          <View style={styles.audioContainer}>
            <Icon name="mic" size={20} color={COLORS.primary} />
            <View style={styles.audioWave}>
              <View style={[styles.audioBar, { height: 10 }]} />
              <View style={[styles.audioBar, { height: 20 }]} />
              <View style={[styles.audioBar, { height: 15 }]} />
              <View style={[styles.audioBar, { height: 25 }]} />
              <View style={[styles.audioBar, { height: 12 }]} />
            </View>
            <Text style={styles.audioDuration}>{message.duration}</Text>
          </View>
        );
      
      case 'file':
        return (
          <View style={styles.fileContainer}>
            <Icon name="file" size={24} color={COLORS.primary} />
            <View style={styles.fileInfo}>
              <Text style={styles.fileName}>{message.fileName}</Text>
              <Text style={styles.fileSize}>{message.fileSize}</Text>
            </View>
          </View>
        );
      
      default:
        return <Text style={styles.messageText}>{message.content}</Text>;
    }
  };

  const renderReactions = () => {
    if (!message.reactions || message.reactions.length === 0) return null;

    return (
      <View style={[styles.reactions, isMine ? styles.myReactions : styles.theirReactions]}>
        {message.reactions.map((reaction, index) => (
          <View key={index} style={styles.reaction}>
            <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
            {reaction.count > 1 && <Text style={styles.reactionCount}>{reaction.count}</Text>}
          </View>
        ))}
      </View>
    );
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.7}
        onLongPress={handleLongPress}
        delayLongPress={500}
        style={[
          styles.container,
          isMine ? styles.myMessage : styles.theirMessage,
        ]}
      >
        {!isMine && showAvatar && (
          <Image 
            source={{ uri: message.senderAvatar || 'https://via.placeholder.com/40' }}
            style={styles.avatar}
          />
        )}

        <View style={[styles.bubble, isMine ? styles.myBubble : styles.theirBubble]}>
          {isGroup && !isMine && (
            <Text style={styles.senderName}>{message.senderName}</Text>
          )}

          {message.replyTo && (
            <View style={styles.replyContainer}>
              <View style={styles.replyLine} />
              <View style={styles.replyContent}>
                <Text style={styles.replySender}>{message.replyTo.senderName}</Text>
                <Text style={styles.replyText} numberOfLines={1}>
                  {message.replyTo.content}
                </Text>
              </View>
            </View>
          )}

          {renderMessageContent()}

          {message.isEdited && !message.isDeleted && (
            <Text style={styles.edited}>edited</Text>
          )}

          <View style={styles.messageFooter}>
            <Text style={[styles.time, isMine && styles.myTime]}>
              {format(new Date(message.createdAt), 'HH:mm')}
            </Text>
            
            {isMine && !message.isDeleted && (
              <Icon 
                name={getStatusIcon()} 
                size={14} 
                color={getStatusColor()}
                style={styles.statusIcon}
              />
            )}
          </View>
        </View>

        {renderReactions()}
      </TouchableOpacity>

      {/* Message Actions Modal */}
      <Modal
        visible={showActions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActions(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowActions(false)}
        >
          <View style={styles.actionSheet}>
            <View style={styles.actionSheetHeader}>
              <Text style={styles.actionSheetTitle}>Message Actions</Text>
            </View>

            <View style={styles.reactionsRow}>
              {['👍', '❤️', '😂', '😮', '😢', '😡'].map(emoji => (
                <TouchableOpacity
                  key={emoji}
                  style={styles.reactionButton}
                  onPress={() => handleReact(emoji)}
                >
                  <Text style={styles.reactionEmojiLarge}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => {
                  onReply?.(message);
                  setShowActions(false);
                }}
              >
                <Icon name="corner-up-left" size={20} color={COLORS.text} />
                <Text style={styles.actionText}>Reply</Text>
              </TouchableOpacity>

              {isMine && (
                <>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => {
                      onEdit?.(message);
                      setShowActions(false);
                    }}
                  >
                    <Icon name="edit-2" size={20} color={COLORS.text} />
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => {
                      Alert.alert(
                        'Delete Message',
                        'Delete for everyone or just for you?',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Delete for me', onPress: () => onDelete?.(message.id, false) },
                          { text: 'Delete for everyone', onPress: () => onDelete?.(message.id, true) },
                        ]
                      );
                      setShowActions(false);
                    }}
                  >
                    <Icon name="trash-2" size={20} color={COLORS.error} />
                    <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => setShowReactions(true)}
              >
                <Icon name="smile" size={20} color={COLORS.text} />
                <Text style={styles.actionText}>React</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => setShowActions(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
  },
  myMessage: {
    justifyContent: 'flex-end',
  },
  theirMessage: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: SPACING.sm,
  },
  bubble: {
    maxWidth: '75%',
    padding: SPACING.sm,
    borderRadius: 16,
    ...SHADOWS.small,
  },
  myBubble: {
    backgroundColor: COLORS.message.sent,
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    backgroundColor: COLORS.message.received,
    borderBottomLeftRadius: 4,
  },
  senderName: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  messageText: {
    color: COLORS.message.receivedText,
    fontSize: FONTS.sizes.md,
    lineHeight: 20,
  },
  myMessageText: {
    color: COLORS.message.sentText,
  },
  time: {
    color: COLORS.message.time,
    fontSize: FONTS.sizes.xs,
    marginTop: SPACING.xs,
  },
  myTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  statusIcon: {
    marginLeft: SPACING.xs,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  reactions: {
    position: 'absolute',
    bottom: -15,
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.xs,
    ...SHADOWS.small,
  },
  myReactions: {
    right: 0,
  },
  theirReactions: {
    left: 50,
  },
  reaction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  reactionEmoji: {
    fontSize: 14,
  },
  reactionCount: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginLeft: 2,
  },
  edited: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    fontStyle: 'italic',
    marginTop: SPACING.xs,
  },
  deletedMessage: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deletedText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    fontStyle: 'italic',
    marginLeft: SPACING.xs,
  },
  imageContainer: {
    width: 200,
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  videoContainer: {
    width: 200,
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  videoThumbnail: {
    width: '100%',
    height: '100%',
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 150,
  },
  audioWave: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.sm,
    flex: 1,
  },
  audioBar: {
    width: 3,
    backgroundColor: COLORS.primary,
    marginHorizontal: 1,
    borderRadius: 1.5,
  },
  audioDuration: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  fileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 150,
  },
  fileInfo: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  fileName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  fileSize: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  replyContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  replyLine: {
    width: 3,
    backgroundColor: COLORS.primary,
    borderRadius: 1.5,
    marginRight: SPACING.sm,
  },
  replyContent: {
    flex: 1,
  },
  replySender: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
  },
  replyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  actionSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.lg,
  },
  actionSheetHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  actionSheetTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
  reactionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  reactionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reactionEmojiLarge: {
    fontSize: 20,
  },
  actionButtons: {
    gap: SPACING.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLight,
  },
  actionText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    marginLeft: SPACING.md,
  },
  deleteButton: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  deleteText: {
    color: COLORS.error,
  },
  cancelButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    flex: 1,
  },
});

export default MessageBubble;