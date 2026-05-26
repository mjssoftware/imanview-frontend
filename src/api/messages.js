import axios from './axios';
import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

class MessageService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  // ============ CONNECTION MANAGEMENT ============

  async connect() {
    const token = await AsyncStorage.getItem('userToken');
    const userId = await AsyncStorage.getItem('userId');
    
    this.socket = io('http://192.168.8.2:3000', {
      auth: { token },
      query: { userId },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
    });

    this.setupBaseListeners();
  }

  setupBaseListeners() {
    this.socket.on('connect', () => {
      console.log('Connected to message service');
      this.reconnectAttempts = 0;
      this.emit('connection:status', true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from message service:', reason);
      this.emit('connection:status', false);
    });

    this.socket.on('reconnect_attempt', (attempt) => {
      this.reconnectAttempts = attempt;
      console.log('Reconnection attempt:', attempt);
    });

    this.socket.on('reconnect_failed', () => {
      console.log('Reconnection failed');
      this.emit('connection:error', 'Failed to reconnect');
    });

    this.socket.on('error', (error) => {
      console.log('Socket error:', error);
      this.emit('connection:error', error);
    });

    // Message events
    this.socket.on('message:new', (data) => {
      this.emit('newMessage', data);
    });

    this.socket.on('message:edited', (data) => {
      this.emit('messageEdited', data);
    });

    this.socket.on('message:deleted', (data) => {
      this.emit('messageDeleted', data);
    });

    this.socket.on('message:reacted', (data) => {
      this.emit('messageReacted', data);
    });

    this.socket.on('messages:read', (data) => {
      this.emit('messagesRead', data);
    });

    // Typing events
    this.socket.on('typing:started', (data) => {
      this.emit('typingStarted', data);
    });

    this.socket.on('typing:stopped', (data) => {
      this.emit('typingStopped', data);
    });

    // Online status events
    this.socket.on('user:online', (data) => {
      this.emit('userOnline', data);
    });

    this.socket.on('user:offline', (data) => {
      this.emit('userOffline', data);
    });

    // Call events
    this.socket.on('call:incoming', (data) => {
      this.emit('incomingCall', data);
    });

    this.socket.on('call:started', (data) => {
      this.emit('callStarted', data);
    });

    this.socket.on('call:accepted', (data) => {
      this.emit('callAccepted', data);
    });

    this.socket.on('call:rejected', (data) => {
      this.emit('callRejected', data);
    });

    this.socket.on('call:ended', (data) => {
      this.emit('callEnded', data);
    });

    // Group events
    this.socket.on('group:created', (data) => {
      this.emit('groupCreated', data);
    });

    this.socket.on('group:added', (data) => {
      this.emit('addedToGroup', data);
    });

    this.socket.on('group:participants-added', (data) => {
      this.emit('participantsAdded', data);
    });

    this.socket.on('group:participant-removed', (data) => {
      this.emit('participantRemoved', data);
    });

    this.socket.on('group:participant-left', (data) => {
      this.emit('participantLeft', data);
    });

    this.socket.on('group:updated', (data) => {
      this.emit('groupUpdated', data);
    });

    this.socket.on('group:removed', (data) => {
      this.emit('removedFromGroup', data);
    });
  }

  // ============ EVENT EMITTER ============

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => callback(data));
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event).filter(cb => cb !== callback);
      this.listeners.set(event, callbacks);
    }
  }

  removeAllListeners(event) {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }

  // ============ CONVERSATION ENDPOINTS ============

  async getConversations(page = 1, limit = 20) {
    try {
      const response = await axios.get('/api/messages/conversations', {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  async getConversation(conversationId) {
    try {
      const response = await axios.get(`/api/messages/conversations/${conversationId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  async createDirectConversation(userId) {
    try {
      const response = await axios.post('/api/messages/conversations/direct', { targetUserId: userId });
      return response.data.conversation;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  async createGroupConversation(data) {
    try {
      const response = await axios.post('/api/messages/conversations/group', data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  async updateConversationSettings(conversationId, settings) {
    try {
      const response = await axios.put(`/api/messages/conversations/${conversationId}/settings`, settings);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  async deleteConversation(conversationId) {
    try {
      const response = await axios.delete(`/api/messages/conversations/${conversationId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // ============ MESSAGE ENDPOINTS ============

  async getMessages(conversationId, page = 1, limit = 50) {
    try {
      const response = await axios.get(`/api/messages/conversations/${conversationId}/messages`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  async searchMessages(query, conversationId = null) {
    try {
      const response = await axios.get('/api/messages/search', {
        params: { query, conversationId }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  async getMessage(messageId) {
    try {
      const response = await axios.get(`/api/messages/${messageId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  async getMessageReplies(messageId, page = 1, limit = 20) {
    try {
      const response = await axios.get(`/api/messages/${messageId}/replies`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }

  // ============ SOCKET.IO EMIT EVENTS ============

  // Send a new message
  sendMessage(conversationId, type, content, parentMessageId = null) {
    this.socket.emit('message:send', {
      conversationId,
      type,
      content,
      parentMessageId,
    });
  }

  // Edit a message
  editMessage(messageId, content) {
    this.socket.emit('message:edit', { messageId, content });
  }

  // Delete a message
  deleteMessage(messageId, deleteForEveryone = false) {
    this.socket.emit('message:delete', { messageId, deleteForEveryone });
  }

  // React to a message
  reactToMessage(messageId, emoji) {
    this.socket.emit('message:react', { messageId, emoji });
  }

  // Mark messages as read
  markAsRead(conversationId, messageIds) {
    this.socket.emit('message:read', { conversationId, messageIds });
  }

  // Typing indicators
  startTyping(conversationId) {
    this.socket.emit('typing:start', { conversationId });
  }

  stopTyping(conversationId) {
    this.socket.emit('typing:stop', { conversationId });
  }

  // ============ CALL EVENTS ============

  startCall(conversationId, type = 'audio') {
    this.socket.emit('call:start', { conversationId, type });
  }

  acceptCall(callId) {
    this.socket.emit('call:accept', { callId });
  }

  rejectCall(callId) {
    this.socket.emit('call:reject', { callId });
  }

  endCall(callId) {
    this.socket.emit('call:end', { callId });
  }

  // ============ GROUP EVENTS ============

  createGroup(name, participants, description = '', avatar = null) {
    this.socket.emit('group:create', { name, participants, description, avatar });
  }

  addParticipants(conversationId, newParticipants) {
    this.socket.emit('group:add-participants', { conversationId, newParticipants });
  }

  removeParticipant(conversationId, userId) {
    this.socket.emit('group:remove-participant', { conversationId, userId });
  }

  leaveGroup(conversationId) {
    this.socket.emit('group:leave', { conversationId });
  }

  updateGroup(conversationId, updates) {
    this.socket.emit('group:update', { conversationId, updates });
  }

  // ============ DISCONNECT ============

  disconnect() {
    if (this.socket) {
      this.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export default new MessageService();