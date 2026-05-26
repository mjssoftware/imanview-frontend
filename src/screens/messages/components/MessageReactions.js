import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '😡', '🎉', '🔥'];

const MessageReactions = ({ 
  visible, 
  onClose, 
  onSelect, 
  currentReactions = [],
  messageId 
}) => {
  const handleSelect = (emoji) => {
    onSelect(emoji);
    onClose();
  };

  const renderReactionItem = ({ item }) => {
    const isSelected = currentReactions.some(r => r.emoji === item);
    
    return (
      <TouchableOpacity
        style={[
          styles.reactionButton,
          isSelected && styles.reactionButtonSelected
        ]}
        onPress={() => handleSelect(item)}
      >
        <Text style={styles.reactionEmoji}>{item}</Text>
        {isSelected && (
          <View style={styles.selectedIndicator}>
            <Icon name="check" size={12} color={COLORS.text} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modalContent}>
          <View style={styles.reactionsGrid}>
            <FlatList
              data={REACTIONS}
              renderItem={renderReactionItem}
              keyExtractor={item => item}
              numColumns={4}
              columnWrapperStyle={styles.reactionRow}
            />
          </View>
          
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.lg,
    width: '80%',
    maxWidth: 400,
  },
  reactionsGrid: {
    marginBottom: SPACING.md,
  },
  reactionRow: {
    justifyContent: 'space-around',
    marginBottom: SPACING.md,
  },
  reactionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  reactionButtonSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  reactionEmoji: {
    fontSize: 30,
  },
  selectedIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  closeButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default MessageReactions;