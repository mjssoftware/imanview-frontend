import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../../utils/theme';

const GiftItem = ({ gift, onPress, isSelected, disabled }) => {
  const [pressed, setPressed] = useState(false);
  const scaleAnim = new Animated.Value(1);

  const handlePressIn = () => {
    setPressed(true);
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    setPressed(false);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => onPress(gift)}
      disabled={disabled}
    >
      <Animated.View
        style={[
          styles.container,
          isSelected && styles.selectedContainer,
          disabled && styles.disabledContainer,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: gift.image }} style={styles.image} />
          {gift.animated && (
            <View style={styles.animatedBadge}>
              <Icon name="zap" size={12} color={COLORS.text} />
            </View>
          )}
        </View>

        <Text style={styles.name}>{gift.name}</Text>
        <Text style={styles.price}>${gift.price}</Text>

        {gift.trending && (
          <View style={styles.trendingBadge}>
            <Icon name="trending-up" size={12} color={COLORS.text} />
            <Text style={styles.trendingText}>Trending</Text>
          </View>
        )}

        {isSelected && (
          <View style={styles.checkmark}>
            <Icon name="check" size={16} color={COLORS.text} />
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 100,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.sm,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOWS.small,
  },
  selectedContainer: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceLight,
  },
  disabledContainer: {
    opacity: 0.5,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: SPACING.xs,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  animatedBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.background,
  },
  name: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  price: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
  },
  trendingBadge: {
    position: 'absolute',
    top: SPACING.xs,
    left: SPACING.xs,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 12,
    gap: 2,
  },
  trendingText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  checkmark: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default GiftItem;