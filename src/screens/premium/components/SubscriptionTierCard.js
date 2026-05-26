import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../../utils/theme';

const SubscriptionTierCard = ({ tier, onSubscribe }) => {
  const getTierColor = (tierName) => {
    switch (tierName?.toLowerCase()) {
      case 'basic':
        return '#9E9E9E';
      case 'premium':
        return '#FF6B6B';
      case 'vip':
        return '#FFC107';
      case 'enterprise':
        return '#9C27B0';
      default:
        return COLORS.primary;
    }
  };

  const tierColor = getTierColor(tier.name);

  return (
    <LinearGradient
      colors={[tierColor + '20', tierColor + '05']}
      style={[styles.container, SHADOWS.small]}
    >
      <View style={[styles.header, { borderBottomColor: tierColor + '40' }]}>
        <Text style={styles.tierName}>{tier.name}</Text>
        <Text style={[styles.tierPrice, { color: tierColor }]}>
          ${tier.price}
          <Text style={styles.tierPeriod}>/mo</Text>
        </Text>
      </View>

      <View style={styles.benefits}>
        {tier.benefits?.map((benefit, index) => (
          <View key={index} style={styles.benefitItem}>
            <Icon name="check-circle" size={16} color={tierColor} />
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.subscribeButton, { backgroundColor: tierColor }]}
        onPress={() => onSubscribe?.(tier)}
      >
        <Text style={styles.subscribeText}>Subscribe</Text>
        <Icon name="arrow-right" size={18} color={COLORS.text} />
      </TouchableOpacity>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 250,
    padding: SPACING.md,
    borderRadius: 16,
    marginRight: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: SPACING.sm,
    marginBottom: SPACING.sm,
    borderBottomWidth: 1,
  },
  tierName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  tierPrice: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
  },
  tierPeriod: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  benefits: {
    marginBottom: SPACING.md,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  benefitText: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  subscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: 25,
    gap: SPACING.sm,
  },
  subscribeText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default SubscriptionTierCard;