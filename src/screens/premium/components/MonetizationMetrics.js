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

const MonetizationMetrics = ({ earnings, onViewAll }) => {
  const metrics = [
    {
      label: 'Total Earnings',
      value: `$${earnings?.total || 0}`,
      icon: 'dollar-sign',
      color: '#4CAF50',
    },
    {
      label: 'This Month',
      value: `$${earnings?.thisMonth || 0}`,
      icon: 'calendar',
      color: '#2196F3',
    },
    {
      label: 'Pending',
      value: `$${earnings?.pending || 0}`,
      icon: 'clock',
      color: '#FF9800',
    },
    {
      label: 'Gifts',
      value: `$${earnings?.gifts || 0}`,
      icon: 'gift',
      color: '#9C27B0',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Earnings Overview</Text>
        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.metricsGrid}>
        {metrics.map((metric, index) => (
          <LinearGradient
            key={index}
            colors={[metric.color + '20', metric.color + '05']}
            style={[styles.metricCard, SHADOWS.small]}
          >
            <View style={[styles.metricIcon, { backgroundColor: metric.color + '20' }]}>
              <Icon name={metric.icon} size={20} color={metric.color} />
            </View>
            <Text style={styles.metricValue}>{metric.value}</Text>
            <Text style={styles.metricLabel}>{metric.label}</Text>
          </LinearGradient>
        ))}
      </View>

      <TouchableOpacity style={styles.payoutButton}>
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientEnd]}
          style={styles.payoutGradient}
        >
          <Text style={styles.payoutText}>Request Payout</Text>
          <Icon name="arrow-right" size={20} color={COLORS.text} />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  viewAll: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  metricCard: {
    width: '48%',
    padding: SPACING.md,
    borderRadius: 12,
    overflow: 'hidden',
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  metricValue: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  metricLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  payoutButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  payoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  payoutText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default MonetizationMetrics;