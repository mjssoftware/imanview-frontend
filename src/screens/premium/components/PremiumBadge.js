import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../../utils/theme';
import { PREMIUM_TYPES, PREMIUM_BADGE_COLORS } from '../../../constants';

const PremiumBadge = ({ type = PREMIUM_TYPES.CREATOR, size = 'medium', animated = true }) => {
  const getBadgeConfig = () => {
    switch (type) {
      case PREMIUM_TYPES.CREATOR:
        return {
          icon: 'star',
          label: 'Creator',
          gradient: ['#FF6B6B', '#FF8E8E'],
        };
      case PREMIUM_TYPES.MODERATOR:
        return {
          icon: 'shield',
          label: 'Moderator',
          gradient: ['#4CAF50', '#81C784'],
        };
      case PREMIUM_TYPES.VERIFIED:
        return {
          icon: 'check-circle',
          label: 'Verified',
          gradient: ['#2196F3', '#64B5F6'],
        };
      case PREMIUM_TYPES.PREMIUM:
        return {
          icon: 'crown',
          label: 'Premium',
          gradient: ['#9C27B0', '#BA68C8'],
        };
      case PREMIUM_TYPES.ENTERPRISE:
        return {
          icon: 'award',
          label: 'Enterprise',
          gradient: ['#FFC107', '#FFD54F'],
        };
      default:
        return {
          icon: 'user',
          label: 'User',
          gradient: [COLORS.primary, COLORS.secondary],
        };
    }
  };

  const config = getBadgeConfig();
  
  const sizeStyles = {
    small: {
      container: { width: 24, height: 24, borderRadius: 12 },
      icon: 12,
    },
    medium: {
      container: { width: 32, height: 32, borderRadius: 16 },
      icon: 16,
    },
    large: {
      container: { width: 48, height: 48, borderRadius: 24 },
      icon: 24,
    },
  };

  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (animated) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, []);

  if (size === 'large') {
    return (
      <View style={styles.largeContainer}>
        <LinearGradient
          colors={config.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.largeBadge, SHADOWS.medium]}
        >
          <Icon name={config.icon} size={24} color={COLORS.text} />
          <Text style={styles.largeLabel}>{config.label}</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.container,
        sizeStyles[size].container,
        {
          transform: [{ scale: animated ? pulseAnim : 1 }],
        },
      ]}
    >
      <LinearGradient
        colors={config.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.badge, sizeStyles[size].container]}
      >
        <Icon name={config.icon} size={sizeStyles[size].icon} color={COLORS.text} />
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...SHADOWS.small,
  },
  badge: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  largeContainer: {
    marginBottom: SPACING.sm,
  },
  largeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    gap: SPACING.xs,
  },
  largeLabel: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
});

export default PremiumBadge;