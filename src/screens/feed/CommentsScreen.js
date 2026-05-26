import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useVideo } from '../../context/VideoContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';
import { format } from 'date-fns';

const CommentsScreen = ({ navigation, route }) => {
  const { videoId, video } = route.params;
  const { videoComments, loadComments, addComment } = useVideo();
  const comments = videoComments[videoId]?.comments || [];
  const [commentText, setCommentText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const isWeb = Platform.OS === 'web' && windowWidth > 768;
  const dynamicContainerStyle = isWeb ? styles.webContainer : styles.mobileContainer;
 

  useEffect(() => {
    loadComments(videoId);
  }, [videoId]);

  const handleSendComment = async () => {
    if (!commentText.trim()) return;

    setIsSending(true);
    await addComment(videoId, commentText);
    setCommentText('');
    setIsSending(false);
  };

  const renderComment = ({ item }) => (
    <View style={styles.commentItem}>
      <Image 
        source={{ uri: item.user.avatar || 'https://ui-avatars.com/api/?name=' + item.name }}
        style={styles.commentAvatar}
      />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUsername}>@{item.user.username}</Text>
          <Text style={styles.commentTime}>
            {format(new Date(item.createdAt), 'MMM d, HH:mm')}
          </Text>
        </View>
        <Text style={styles.commentText}>{item.content}</Text>
        
        {/* Comment Actions */}
        <View style={styles.commentActions}>
          <TouchableOpacity style={styles.commentAction}>
            <Icon name="heart" size={14} color={COLORS.textMuted} />
            <Text style={styles.commentActionText}>{item.likes || 0}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.commentAction}>
            <Icon name="message-circle" size={14} color={COLORS.textMuted} />
            <Text style={styles.commentActionText}>Reply</Text>
          </TouchableOpacity>
        </View>

        {/* Replies (if any) */}
        {item.replies?.length > 0 && (
          <TouchableOpacity style={styles.viewReplies}>
            <Text style={styles.viewRepliesText}>
              View {item.replies.length} replies
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
       <View style={[styles.mainWrapper, isWeb && styles.webWrapper]}>
       {isWeb && (
      <View style={styles.webVideoPreview}>
        <Image source={{ uri: video?.thumbnailUrl }} style={styles.previewImage} />
      </View>
    )}
   <KeyboardAvoidingView
      style={[styles.container, isWeb && styles.webCommentSection]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={isWeb ? 0 : 90}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Comments ({videoComments[videoId]?.totalComments || 0})
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Comments List */}
      <FlatList
        data={comments}
        renderItem={renderComment}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.commentsList,
          !isWeb && { paddingBottom: 100 } 
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyComments}>
            <Icon name="message-circle" size={50} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No comments yet</Text>
            <Text style={styles.emptyText}>
              Be the first to comment on this video
            </Text>
          </View>
        }
      />

      {/* Input Bar */}
      <View style={[styles.inputBar, isWeb && styles.webInputBar]}>
        <Image 
          source={{ uri: video?.user?.avatar || 'https://ui-avatars.com/api/?name=' +           item.name }}
          style={styles.inputAvatar}
        />
        <TextInput
          style={styles.input}
          placeholder="Add a comment..."
          placeholderTextColor={COLORS.textMuted}
          value={commentText}
          onChangeText={setCommentText}
          multiline
          maxLength={500}
        />
        {isSending ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <TouchableOpacity 
            style={[
              styles.sendButton,
              !commentText.trim() && styles.sendButtonDisabled,
            ]}
            onPress={handleSendComment}
            disabled={!commentText.trim()}
          >
            <Icon 
              name="send" 
              size={20} 
              color={commentText.trim() ? COLORS.primary : COLORS.textMuted} 
            />
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
 </View>
  );
};

const styles = StyleSheet.create({
mainWrapper: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  webWrapper: {
    flexDirection: 'row', 
    justifyContent: 'center',
    alignItems: 'center',
  },
  webVideoPreview: {
    flex: 1, 
    height: '100%',
    backgroundColor: '#000',
  },
  webCommentSection: {
    flex: 1, 
    maxWidth: 500, 
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
  },
  mobileContainer: {
    flex: 1,
  },
  webInputBar: {
    paddingBottom: SPACING.md,
    borderTopWidth: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
  commentsList: {
    padding: SPACING.md,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  commentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.sm,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  commentUsername: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginRight: SPACING.sm,
  },
  commentTime: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
  commentText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    lineHeight: 20,
    marginBottom: SPACING.xs,
  },
  commentActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  commentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  commentActionText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
  viewReplies: {
    marginTop: SPACING.xs,
  },
  viewRepliesText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
  emptyComments: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  inputAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
  },
  sendButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

export default CommentsScreen;