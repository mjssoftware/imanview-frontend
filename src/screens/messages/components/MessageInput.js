import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Keyboard,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../../utils/theme';

const MessageInput = ({ onSend, onTyping, onStopTyping, replyTo, onCancelReply }) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (replyTo) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [replyTo]);

  const handleTyping = (text) => {
    setMessage(text);

    if (!isTyping && text.length > 0) {
      setIsTyping(true);
      onTyping?.();
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        onStopTyping?.();
      }
    }, 1000);
  };

  const handleSend = () => {
    if (message.trim()) {
      onSend(message.trim(), 'text', replyTo?.id);
      setMessage('');
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        setIsTyping(false);
        onStopTyping?.();
      }
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      onSend(result.assets[0].uri, 'image', replyTo?.id);
    }
    setShowAttachments(false);
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({});
    if (result.type !== 'cancel') {
      onSend(result, 'file', replyTo?.id);
    }
    setShowAttachments(false);
  };

  const recordAudio = async () => {
    // Implement audio recording
    setShowAttachments(false);
  };

  return (
    <View style={styles.container}>
      {/* Reply Preview */}
      {replyTo && (
        <Animated.View
          style={[
            styles.replyPreview,
            {
              transform: [{
                translateY: slideAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [100, 0],
                }),
              }],
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.replyLine} />
          <View style={styles.replyContent}>
            <Text style={styles.replyLabel}>
              Replying to {replyTo.senderName}
            </Text>
            <Text style={styles.replyText} numberOfLines={1}>
              {replyTo.content}
            </Text>
          </View>
          <TouchableOpacity onPress={onCancelReply}>
            <Icon name="x" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Input Bar */}
      <View style={styles.inputBar}>
        {/* Attachments Button */}
        <TouchableOpacity
          style={styles.attachButton}
          onPress={() => setShowAttachments(!showAttachments)}
        >
          <Icon 
            name="plus" 
            size={24} 
            color={showAttachments ? COLORS.primary : COLORS.textMuted} 
          />
        </TouchableOpacity>

        {/* Text Input */}
        <View style={styles.inputContainer}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Message..."
            placeholderTextColor={COLORS.textMuted}
            value={message}
            onChangeText={handleTyping}
            multiline
            maxLength={1000}
          />
        </View>

        {/* Send Button */}
        {message.trim() ? (
          <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
            <Icon name="send" size={20} color={COLORS.text} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.micButton}>
            <Icon name="mic" size={20} color={COLORS.text} />
          </TouchableOpacity>
        )}
      </View>

      {/* Attachments Menu */}
      {showAttachments && (
        <View style={styles.attachmentsMenu}>
          <TouchableOpacity style={styles.attachmentItem} onPress={pickImage}>
            <View style={[styles.attachmentIcon, { backgroundColor: '#8A2BE2' }]}>
              <Icon name="image" size={20} color={COLORS.text} />
            </View>
            <Text style={styles.attachmentText}>Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.attachmentItem} onPress={pickDocument}>
            <View style={[styles.attachmentIcon, { backgroundColor: '#4CAF50' }]}>
              <Icon name="file" size={20} color={COLORS.text} />
            </View>
            <Text style={styles.attachmentText}>Document</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.attachmentItem} onPress={recordAudio}>
            <View style={[styles.attachmentIcon, { backgroundColor: '#FF6B6B' }]}>
              <Icon name="mic" size={20} color={COLORS.text} />
            </View>
            <Text style={styles.attachmentText}>Audio</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.attachmentItem}
            onPress={() => setShowAttachments(false)}
          >
            <View style={[styles.attachmentIcon, { backgroundColor: COLORS.surfaceLight }]}>
              <Icon name="x" size={20} color={COLORS.textMuted} />
            </View>
            <Text style={styles.attachmentText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
  },
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  replyLine: {
    width: 3,
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 1.5,
    marginRight: SPACING.sm,
  },
  replyContent: {
    flex: 1,
  },
  replyLabel: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
  },
  replyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SPACING.sm,
    backgroundColor: COLORS.background,
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    padding: 0,
    maxHeight: 80,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  micButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  attachmentsMenu: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  attachmentItem: {
    alignItems: 'center',
  },
  attachmentIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  attachmentText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
});

export default MessageInput;