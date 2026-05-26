import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../../../context/UserContext';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const BlockButton = ({ userId, username, onBlockChange }) => {
  const [isBlocked, setIsBlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { blockUser, unblockUser } = useUser();

  const handleBlock = () => {
    Alert.alert(
      `Block @${username}?`,
      'They will not be able to follow you or view your content, and you will not see their content.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          onPress: performBlock,
          style: 'destructive',
        },
      ]
    );
  };

  const handleUnblock = () => {
    Alert.alert(
      `Unblock @${username}?`,
      'They will be able to follow you and view your content again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unblock',
          onPress: performUnblock,
        },
      ]
    );
  };

  const performBlock = async () => {
    setIsLoading(true);
    const result = await blockUser(userId);
    if (result.success) {
      setIsBlocked(true);
      onBlockChange?.(true);
    }
    setIsLoading(false);
  };

  const performUnblock = async () => {
    setIsLoading(true);
    const result = await unblockUser(userId);
    if (result.success) {
      setIsBlocked(false);
      onBlockChange?.(false);
    }
    setIsLoading(false);
  };

  return (
    <TouchableOpacity
      style={[styles.button, isBlocked ? styles.unblockButton : styles.blockButton]}
      onPress={isBlocked ? handleUnblock : handleBlock}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={COLORS.text} />
      ) : (
        <>
          <Icon
            name={isBlocked ? 'user-check' : 'user-x'}
            size={18}
            color={isBlocked ? COLORS.success : COLORS.error}
          />
          <Text style={[styles.text, isBlocked ? styles.unblockText : styles.blockText]}>
            {isBlocked ? 'Unblock' : 'Block'}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    gap: SPACING.xs,
  },
  blockButton: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  unblockButton: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  text: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  blockText: {
    color: COLORS.error,
  },
  unblockText: {
    color: COLORS.success,
  },
});

export default BlockButton;