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

const AnalyticsCard = ({ title, value, change, icon, color }) => {
  const isPositive = change > 0;
  const changeColor = isPositive ? COLORS.success : COLORS.error;

  return (
    <View style={[styles.container, SHADOWS.small]}>
      <LinearGradient
        colors={[color + '20', color + '05']}
        style={styles.gradient}
      >
        <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
          <Icon name={icon} size={20} color={color} />
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.value}>{value}</Text>

        {change !== undefined && (
          <View style={styles.changeContainer}>
            <Icon
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={14}
              color={changeColor}
            />
            <Text style={[styles.change, { color: changeColor }]}>
              {Math.abs(change)}%
            </Text>
          </View>
        )}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradient: {
    padding: SPACING.md,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  title: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginBottom: SPACING.xs,
  },
  value: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  change: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
});

export default AnalyticsCard;