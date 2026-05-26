import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import MessageService from '../api/messages';
import { useAuth } from './AuthContext';
import { Alert } from 'react-native';

const MessagesContext = createContext({});

export const useMessages = () => useContext(MessagesContext);

export const MessagesProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState({});
  const [typingUsers, setTypingUsers] = useState({});
  const [onlineUsers, setOnlineUsers] = useState({});
  const [activeCall, setActiveCall] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [callHistory, setCallHistory] = useState([]);
  const [messageReactions, setMessageReactions] = useState({});
  
  const { user } = useAuth();
  const messageServiceRef = useRef(MessageService);

  useEffect(() => {
    if (user) {
      connectToMessageService();
      loadConversations();
    }

    return () => {
      messageServiceRef.current.disconnect();
    };
  }, [user]);

  // ============ CONNECTION ============

  const connectToMessageService = async () => {
    try {
      await messageServiceRef.current.connect();
      setIsConnected(true);
      setupListeners();
    } catch (error) {
      console.log('Error connecting to message service:', error);
      setIsConnected(false);
    }
  };

  // ============ LISTENERS ============

  const setupListeners = () => {
    // Connection status
    messageServiceRef.current.on('connection:status', (status) => {
      setIsConnected(status);
    });

    messageServiceRef.current.on('connection:error', (error) => {
      console.log('Connection error:', error);
      setIsConnected(false);
    });

    // New message listener
    messageServiceRef.current.on('newMessage', ({ conversationId, message }) => {
      handleNewMessage(conversationId, message);
    });

    // Message edited listener
    messageServiceRef.current.on('messageEdited', ({ messageId, content, conversationId }) => {
      handleMessageEdited(conversationId, messageId, content);
    });

    // Message deleted listener
    messageServiceRef.current.on('messageDeleted', ({ messageId, conversationId, deleteForEveryone }) => {
      handleMessageDeleted(conversationId, messageId, deleteForEveryone);
    });

    // Message reaction listener
    messageServiceRef.current.on('messageReacted', ({ messageId, reactions, conversationId }) => {
      handleMessageReaction(conversationId, messageId, reactions);
    });

    // Messages read listener
    messageServiceRef.current.on('messagesRead', ({ userId, conversationId, messageIds }) => {
      handleMessagesRead(conversationId, messageIds);
    });

    // Typing listeners
    messageServiceRef.current.on('typingStarted', ({ userId, conversationId }) => {
      handleTypingStarted(conversationId, userId);
    });

    messageServiceRef.current.on('typingStopped', ({ userId, conversationId }) => {
      handleTypingStopped(conversationId, userId);
    });

    // Online status listeners
    messageServiceRef.current.on('userOnline', ({ userId }) => {
      setOnlineUsers(prev => ({ ...prev, [userId]: true }));
    });

    messageServiceRef.current.on('userOffline', ({ userId }) => {
      setOnlineUsers(prev => ({ ...prev, [userId]: false }));
    });

    // Call listeners
    messageServiceRef.current.on('incomingCall', handleIncomingCall);
    messageServiceRef.current.on('callStarted', handleCallStarted);
    messageServiceRef.current.on('callAccepted', handleCallAccepted);
    messageServiceRef.current.on('callRejected', handleCallRejected);
    messageServiceRef.current.on('callEnded', handleCallEnded);

    // Group listeners
    messageServiceRef.current.on('groupCreated', handleGroupCreated);
    messageServiceRef.current.on('addedToGroup', handleAddedToGroup);
    messageServiceRef.current.on('participantsAdded', handleParticipantsAdded);
    messageServiceRef.current.on('participantRemoved', handleParticipantRemoved);
    messageServiceRef.current.on('participantLeft', handleParticipantLeft);
    messageServiceRef.current.on('groupUpdated', handleGroupUpdated);
    messageServiceRef.current.on('removedFromGroup', handleRemovedFromGroup);
  };

  // ============ MESSAGE HANDLERS ============

  const handleNewMessage = (conversationId, message) => {
    // Add message to messages state
    setMessages(prev => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] || []), message]
    }));

    // Update conversation last message
    setConversations(prev => 
      prev.map(conv => {
        if (conv.id === conversationId) {
          return {
            ...conv,
            lastMessage: message,
            updatedAt: new Date(),
            unreadCount: message.senderId !== user?.id 
              ? (conv.unreadCount || 0) + 1 
              : conv.unreadCount
          };
        }
        return conv;
      })
    );

    // Update unread count
    if (message.senderId !== user?.id) {
      setUnreadCount(prev => prev + 1);
    }

    // Show notification if not in conversation
    if (activeConversation?.id !== conversationId) {
      // You could show a local notification here
    }
  };

  const handleMessageEdited = (conversationId, messageId, content) => {
    setMessages(prev => ({
      ...prev,
      [conversationId]: prev[conversationId]?.map(msg =>
        msg.id === messageId ? { ...msg, content, isEdited: true } : msg
      )
    }));
  };

  const handleMessageDeleted = (conversationId, messageId, deleteForEveryone) => {
    if (deleteForEveryone) {
      setMessages(prev => ({
        ...prev,
        [conversationId]: prev[conversationId]?.filter(msg => msg.id !== messageId)
      }));
    } else {
      setMessages(prev => ({
        ...prev,
        [conversationId]: prev[conversationId]?.map(msg =>
          msg.id === messageId 
            ? { ...msg, isDeleted: true, content: 'This message was deleted' } 
            : msg
        )
      }));
    }
  };

  const handleMessageReaction = (conversationId, messageId, reactions) => {
    setMessages(prev => ({
      ...prev,
      [conversationId]: prev[conversationId]?.map(msg =>
        msg.id === messageId ? { ...msg, reactions } : msg
      )
    }));
    setMessageReactions(prev => ({ ...prev, [messageId]: reactions }));
  };

  const handleMessagesRead = (conversationId, messageIds) => {
    setMessages(prev => ({
      ...prev,
      [conversationId]: prev[conversationId]?.map(msg =>
        messageIds.includes(msg.id) ? { ...msg, read: true } : msg
      )
    }));

    setConversations(prev => 
      prev.map(conv =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
      )
    );
  };

  // ============ TYPING HANDLERS ============

  const handleTypingStarted = (conversationId, userId) => {
    if (userId === user?.id) return;
    
    setTypingUsers(prev => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] || []), userId]
    }));
  };

  const handleTypingStopped = (conversationId, userId) => {
    if (userId === user?.id) return;
    
    setTypingUsers(prev => ({
      ...prev,
      [conversationId]: prev[conversationId]?.filter(id => id !== userId) || []
    }));
  };

  // ============ CALL HANDLERS ============

  const handleIncomingCall = (callData) => {
    setActiveCall(callData);
    
    // Add to call history
    setCallHistory(prev => [callData, ...prev]);

    // Show incoming call notification
    Alert.alert(
      '📞 Incoming Call',
      `${callData.initiatorName} is calling...`,
      [
        { 
          text: 'Decline', 
          onPress: () => rejectCall(callData.callId),
          style: 'cancel' 
        },
        { 
          text: 'Accept', 
          onPress: () => acceptCall(callData.callId) 
        },
      ],
      { cancelable: false }
    );
  };

  const handleCallStarted = (callData) => {
    setActiveCall(callData);
  };

  const handleCallAccepted = ({ callId, userId }) => {
    if (activeCall?.callId === callId) {
      setActiveCall(prev => ({ 
        ...prev, 
        status: 'connected',
        participants: [...(prev.participants || []), userId]
      }));
    }
  };

  const handleCallRejected = ({ callId, userId }) => {
    if (activeCall?.callId === callId) {
      Alert.alert('Call Rejected', 'The user declined your call');
      setActiveCall(null);
    }
  };

  const handleCallEnded = ({ callId, duration }) => {
    if (activeCall?.callId === callId) {
      setActiveCall(null);
      
      // Update call history with duration
      setCallHistory(prev =>
        prev.map(call =>
          call.callId === callId ? { ...call, duration, endedAt: new Date() } : call
        )
      );
    }
  };

  // ============ GROUP HANDLERS ============

  const handleGroupCreated = ({ conversation }) => {
    setConversations(prev => [conversation, ...prev]);
  };

  const handleAddedToGroup = ({ conversation }) => {
    setConversations(prev => [conversation, ...prev]);
    Alert.alert('Added to Group', `You were added to ${conversation.name}`);
  };

  const handleParticipantsAdded = ({ conversationId, newParticipants }) => {
    setConversations(prev => 
      prev.map(conv => 
        conv.id === conversationId 
          ? { ...conv, participants: [...conv.participants, ...newParticipants] }
          : conv
      )
    );
  };

  const handleParticipantRemoved = ({ conversationId, userId }) => {
    if (userId === user?.id) {
      // User was removed from group
      setConversations(prev => prev.filter(conv => conv.id !== conversationId));
      if (activeConversation?.id === conversationId) {
        setActiveConversation(null);
        Alert.alert('Removed', 'You were removed from the group');
      }
    } else {
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, participants: conv.participants.filter(p => p.id !== userId) }
            : conv
        )
      );
    }
  };

  const handleParticipantLeft = ({ conversationId, userId }) => {
    setConversations(prev => 
      prev.map(conv => 
        conv.id === conversationId 
          ? { ...conv, participants: conv.participants.filter(p => p.id !== userId) }
          : conv
      )
    );
  };

  const handleGroupUpdated = ({ conversationId, updates }) => {
    setConversations(prev => 
      prev.map(conv => 
        conv.id === conversationId ? { ...conv, ...updates } : conv
      )
    );
  };

  const handleRemovedFromGroup = ({ conversationId }) => {
    setConversations(prev => prev.filter(conv => conv.id !== conversationId));
    if (activeConversation?.id === conversationId) {
      setActiveConversation(null);
      Alert.alert('Removed', 'You were removed from the group');
    }
  };

  // ============ API CALLS ============

  const loadConversations = async () => {
    try {
      const data = await messageServiceRef.current.getConversations();
      setConversations(data.conversations);
      
      // Calculate unread count
      const unread = data.conversations.reduce((sum, conv) => sum + (conv.unreadCount || 0), 0);
      setUnreadCount(unread);
    } catch (error) {
      console.log('Error loading conversations:', error);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      const data = await messageServiceRef.current.getMessages(conversationId);
      setMessages(prev => ({ ...prev, [conversationId]: data.messages }));
      
      // Mark messages as read
      const unreadMessages = data.messages
        .filter(msg => !msg.read && msg.senderId !== user?.id)
        .map(msg => msg.id);
      
      if (unreadMessages.length > 0) {
        markAsRead(conversationId, unreadMessages);
      }
    } catch (error) {
      console.log('Error loading messages:', error);
    }
  };

  const searchMessages = async (query, conversationId = null) => {
    try {
      return await messageServiceRef.current.searchMessages(query, conversationId);
    } catch (error) {
      console.log('Error searching messages:', error);
      return [];
    }
  };

  // ============ SOCKET EMIT FUNCTIONS ============

  const sendMessage = (conversationId, content, type = 'text', parentMessageId = null) => {
    messageServiceRef.current.sendMessage(conversationId, type, content, parentMessageId);
  };

  const editMessage = (messageId, content) => {
    messageServiceRef.current.editMessage(messageId, content);
  };

  const deleteMessage = (messageId, deleteForEveryone = false) => {
    messageServiceRef.current.deleteMessage(messageId, deleteForEveryone);
  };

  const reactToMessage = (messageId, emoji) => {
    messageServiceRef.current.reactToMessage(messageId, emoji);
  };

  const markAsRead = (conversationId, messageIds) => {
    messageServiceRef.current.markAsRead(conversationId, messageIds);
    
    // Optimistic update
    setMessages(prev => ({
      ...prev,
      [conversationId]: prev[conversationId]?.map(msg =>
        messageIds.includes(msg.id) ? { ...msg, read: true } : msg
      )
    }));

    setConversations(prev => 
      prev.map(conv =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
      )
    );
  };

  const startTyping = (conversationId) => {
    messageServiceRef.current.startTyping(conversationId);
  };

  const stopTyping = (conversationId) => {
    messageServiceRef.current.stopTyping(conversationId);
  };

  // ============ CALL FUNCTIONS ============

  const startCall = (conversationId, type = 'audio') => {
    messageServiceRef.current.startCall(conversationId, type);
  };

  const acceptCall = (callId) => {
    messageServiceRef.current.acceptCall(callId);
    setActiveCall(prev => ({ ...prev, status: 'connected' }));
  };

  const rejectCall = (callId) => {
    messageServiceRef.current.rejectCall(callId);
    setActiveCall(null);
  };

  const endCall = (callId) => {
    messageServiceRef.current.endCall(callId);
    setActiveCall(null);
  };

  // ============ GROUP FUNCTIONS ============

  const createGroup = async (name, participants, description = '', avatar = null) => {
    try {
      const conversation = await messageServiceRef.current.createGroupConversation({
        name,
        participants,
        description,
        avatar
      });
      
      setConversations(prev => [conversation, ...prev]);
      return conversation;
    } catch (error) {
      console.log('Error creating group:', error);
      throw error;
    }
  };

  const addParticipants = (conversationId, newParticipants) => {
    messageServiceRef.current.addParticipants(conversationId, newParticipants);
  };

  const removeParticipant = (conversationId, userId) => {
    messageServiceRef.current.removeParticipant(conversationId, userId);
  };

  const leaveGroup = (conversationId) => {
    messageServiceRef.current.leaveGroup(conversationId);
    setConversations(prev => prev.filter(conv => conv.id !== conversationId));
    if (activeConversation?.id === conversationId) {
      setActiveConversation(null);
    }
  };

  const updateGroup = (conversationId, updates) => {
    messageServiceRef.current.updateGroup(conversationId, updates);
  };

  // ============ CONVERSATION FUNCTIONS ============

  const createDirectConversation = async (userId) => {
    try {
      const conversation = await messageServiceRef.current.createDirectConversation(userId);
      setConversations(prev => [conversation, ...prev]);
      return conversation;
    } catch (error) {
      console.log('Error creating conversation:', error);
      throw error;
    }
  };

  const updateConversationSettings = async (conversationId, settings) => {
    try {
      const updated = await messageServiceRef.current.updateConversationSettings(conversationId, settings);
      setConversations(prev => 
        prev.map(conv => conv.id === conversationId ? { ...conv, settings: updated } : conv)
      );
      return updated;
    } catch (error) {
      console.log('Error updating conversation settings:', error);
      throw error;
    }
  };

  const deleteConversation = async (conversationId) => {
    try {
      await messageServiceRef.current.deleteConversation(conversationId);
      setConversations(prev => prev.filter(conv => conv.id !== conversationId));
      if (activeConversation?.id === conversationId) {
        setActiveConversation(null);
      }
    } catch (error) {
      console.log('Error deleting conversation:', error);
      throw error;
    }
  };

  // ============ UTILITY FUNCTIONS ============

  const getOnlineStatus = (userId) => {
    return onlineUsers[userId] || false;
  };

  const getTypingUsers = (conversationId) => {
    return (typingUsers[conversationId] || [])
      .map(userId => {
        const participant = conversations
          .find(c => c.id === conversationId)
          ?.participants.find(p => p.id === userId);
        return participant?.name || 'Someone';
      });
  };

  const getUnreadCount = () => {
    return unreadCount;
  };

  const clearUnreadCount = () => {
    setUnreadCount(0);
  };

  return (
    <MessagesContext.Provider
      value={{
        // State
        conversations,
        activeConversation,
        setActiveConversation,
        messages,
        typingUsers,
        onlineUsers,
        activeCall,
        isConnected,
        unreadCount,
        callHistory,
        messageReactions,

        // Message functions
        loadMessages,
        sendMessage,
        editMessage,
        deleteMessage,
        reactToMessage,
        markAsRead,
        searchMessages,

        // Typing functions
        startTyping,
        stopTyping,
        getTypingUsers,

        // Online status
        getOnlineStatus,

        // Call functions
        startCall,
        acceptCall,
        rejectCall,
        endCall,

        // Group functions
        createGroup,
        addParticipants,
        removeParticipant,
        leaveGroup,
        updateGroup,

        // Conversation functions
        createDirectConversation,
        updateConversationSettings,
        deleteConversation,
        loadConversations,

        // Utility
        getUnreadCount,
        clearUnreadCount,
      }}
    >
      {children}
    </MessagesContext.Provider>
  );
};