import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const PrivacySelector = ({ visible, currentValue, onClose, onSelect }) => {
  const [selected, setSelected] = useState(currentValue);

  const privacyOptions = [
    {
      id: 'public',
      title: 'Public',
      description: 'Anyone can view, comment, and duet with this video',
      icon: 'globe',
      color: COLORS.primary,
    },
    {
      id: 'friends',
      title: 'Friends',
      description: 'Only your friends can view this video',
      icon: 'users',
      color: COLORS.success,
    },
    {
      id: 'private',
      title: 'Private',
      description: 'Only you can view this video',
      icon: 'lock',
      color: COLORS.warning,
    },
  ];

  const handleSelect = (optionId) => {
    setSelected(optionId);
  };

  const handleConfirm = () => {
    onSelect(selected);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Privacy Settings</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="x" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Choose who can see your video
          </Text>

          {/* Options */}
          <View style={styles.optionsContainer}>
            {privacyOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionCard,
                  selected === option.id && styles.optionCardSelected,
                ]}
                onPress={() => handleSelect(option.id)}
              >
                <View style={[styles.optionIcon, { backgroundColor: option.color + '20' }]}>
                  <Icon name={option.icon} size={24} color={option.color} />
                </View>
                
                <View style={styles.optionInfo}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>

                {selected === option.id && (
                  <View style={[styles.radioSelected, { backgroundColor: option.color }]}>
                    <Icon name="check" size={16} color={COLORS.text} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Note */}
          <View style={styles.note}>
            <Icon name="info" size={16} color={COLORS.textSecondary} />
            <Text style={styles.noteText}>
              You can change privacy settings anytime after posting
            </Text>
          </View>

          {/* Confirm Button */}
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={handleConfirm}
          >
            <Text style={styles.confirmButtonText}>Apply Privacy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  title: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.lg,
  },
  optionsContainer: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceLight,
  },
  optionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  optionDescription: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  radioSelected: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  note: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  noteText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default PrivacySelector;