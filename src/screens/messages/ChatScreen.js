import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useMessages } from '../../context/MessagesContext';
import { useAuth } from '../../context/AuthContext';
import MessageBubble from './components/MessageBubble';
import MessageInput from './components/MessageInput';
import TypingIndicator from './components/TypingIndicator';
import ReplyPreview from './components/ReplyPreview';
import VoiceMessagePlayer from './components/VoiceMessagePlayer';
import MessageReactions from './components/MessageReactions';
import CallNotification from './components/CallNotification';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const ChatScreen = ({ navigation, route }) => {
  const { conversation } = route.params;
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
const [showReactions, setShowReactions] = useState(false);
const [selectedMessage, setSelectedMessage] = useState(null);
  
  const flatListRef = useRef(null);
  const { 
    messages, 
    loadMessages, 
    sendMessage, 
    editMessage,
    deleteMessage,
    startTyping, 
    stopTyping,
    markAsRead,
    typingUsers,
    onlineUsers,
  } = useMessages();
  const { user } = useAuth();

  const conversationMessages = messages[conversation.id] || [];
  const typingUserNames = (typingUsers[conversation.id] || [])
    .map(userId => {
      const participant = conversation.participants?.find(p => p.id === userId);
      return participant?.name;
    })
    .filter(Boolean);

  useEffect(() => {
    loadMessages(conversation.id);
    
    // Mark messages as read when opening chat
    const unreadMessages = conversationMessages
      .filter(msg => !msg.read && msg.senderId !== user?.id)
      .map(msg => msg.id);
    
    if (unreadMessages.length > 0) {
      markAsRead(conversation.id, unreadMessages);
    }
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (conversationMessages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [conversationMessages]);

  const handleSend = (content, type, replyToId) => {
    if (editingMessage) {
      editMessage(editingMessage.id, content);
      setEditingMessage(null);
    } else {
      sendMessage(conversation.id, content, type, replyToId);
    }
  };

  const handleReply = (message) => {
    setReplyingTo(message);
  };

  const handleEdit = (message) => {
    setEditingMessage(message);
  };

  const handleDelete = (messageId, deleteForEveryone) => {
    deleteMessage(messageId, deleteForEveryone);
  };


const handleReactionSelect = (emoji) => {
  if (selectedMessage) {
    reactToMessage(selectedMessage.id, emoji);
  }
};
  const handleCall = (type) => {
    Alert.alert(
      'Start Call',
      `Start ${type} call with ${conversation.type === 'group' ? 'group' : 'this user'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Start', 
          onPress: () => {
            // Implement call functionality
            navigation.navigate('Call', { 
              conversationId: conversation.id,
              type,
              participants: conversation.participants,
            });
          }
        },
      ]
    );
  };

  const getOtherUser = () => {
    if (conversation.type === 'group') return null;
    return conversation.participants?.find(p => p.id !== user?.id);
  };

  const otherUser = getOtherUser();
  const isOnline = otherUser && onlineUsers[otherUser.id];

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Icon name="arrow-left" size={24} color={COLORS.text} />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.headerInfo}
        onPress={() => navigation.navigate('GroupInfo', { conversation })}
      >
        <Image 
          source={{ uri: conversation.avatar || 'https://ui-avatars.com/api/?name=' + item.name }}
          style={styles.headerAvatar}
        />
        <View style={styles.headerText}>
          <Text style={styles.headerName}>
            {conversation.type === 'group' ? conversation.name : otherUser?.name}
          </Text>
          {conversation.type !== 'group' && (
            <Text style={styles.headerStatus}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.headerActions}>
        {conversation.type !== 'group' && (
          <>
            <TouchableOpacity 
              style={styles.headerButton}
              onPress={() => handleCall('audio')}
            >
              <Icon name="phone" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerButton}
              onPress={() => handleCall('video')}
            >
              <Icon name="video" size={20} color={COLORS.text} />
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity style={styles.headerButton}>
          <Icon name="more-vertical" size={20} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}

      <FlatList
        ref={flatListRef}
        data={conversationMessages}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isGroup={conversation.type === 'group'}
            showAvatar={conversation.type === 'group'}
            onReply={handleReply}
            onEdit={handleEdit}
            onDelete={handleDelete}
            >
            {item.type === 'audio' && (
             <VoiceMessagePlayer
             audioUri={item.content}
             duration={item.duration}
             isMine={item.senderId === user?.id}
             />
            )}
           </MessageBubble>
         
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        inverted={false}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        ListFooterComponent={
          typingUserNames.length > 0 ? (
            <TypingIndicator users={typingUserNames} />
          ) : null
        }
      />
       <ReplyPreview
        replyTo={replyingTo}
        onCancel={() => setReplyingTo(null)}
        />
        {activeCall && (
      <CallNotification
    call={activeCall}
    onAccept={() => acceptCall(activeCall.callId)}
    onDecline={() => rejectCall(activeCall.callId)}
  />
)}
      <MessageInput
        onSend={handleSend}
        onTyping={() => startTyping(conversation.id)}
        onStopTyping={() => stopTyping(conversation.id)}
        replyTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        editingMessage={editingMessage}
      />
      <MessageReactions
       visible={showReactions}
       onClose={() => setShowReactions(false)}
       onSelect={handleReactionSelect}
       currentReactions={selectedMessage?.reactions}
       messageId={selectedMessage?.id}
     />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.xs,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.sm,
  },
  headerText: {
    flex: 1,
  },
  headerName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  headerStatus: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesList: {
    paddingVertical: SPACING.md,
  },
});

export default ChatScreen;