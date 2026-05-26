import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';
import { format, isValid } from 'date-fns';

const TransactionItem = ({ transaction, onPress }) => {
 
const formatDate = (dateValue) => {
    const date = new Date(dateValue);
    return isValid(date) 
      ? format(date, 'MMM d, yyyy • HH:mm') 
      : 'Unknown Date';
  };


 const getIcon = () => {
    switch (transaction.type) {
      case 'deposit':
        return 'arrow-down';
      case 'withdrawal':
        return 'arrow-up';
      case 'gift_sent':
        return 'gift';
      case 'gift_received':
        return 'gift';
      case 'subscription':
        return 'star';
      default:
        return 'credit-card';
    }
  };

  const getIconBackground = () => {
    switch (transaction.type) {
      case 'deposit':
        return COLORS.success;
      case 'withdrawal':
        return COLORS.error;
      case 'gift_sent':
        return COLORS.secondary;
      case 'gift_received':
        return COLORS.primary;
      case 'subscription':
        return COLORS.info;
      default:
        return COLORS.surfaceLight;
    }
  };

  const getAmountColor = () => {
    if (transaction.type === 'deposit' || transaction.type === 'gift_received') {
      return COLORS.success;
    }
    return COLORS.error;
  };

  const getAmountPrefix = () => {
    if (transaction.type === 'deposit' || transaction.type === 'gift_received') {
      return '+';
    }
    return '-';
  };

  return (
    <TouchableOpacity style={styles.container} onPress={() => onPress?.(transaction)}>
      <View style={[styles.iconContainer, { backgroundColor: getIconBackground() }]}>
        <Icon name={getIcon()} size={20} color={COLORS.text} />
      </View>

      <View style={styles.details}>
        <Text style={styles.title}>{transaction.title}</Text>
        <Text style={styles.date}>
        {formatDate(transaction.createdAt)}
        </Text>
        {transaction.description && (
          <Text style={styles.description} numberOfLines={1}>
            {transaction.description}
          </Text>
        )}
      </View>

      <View style={styles.amountContainer}>
        <Text style={[styles.amount, { color: getAmountColor() }]}>
          {getAmountPrefix()}${Math.abs(transaction.amount).toFixed(2)}
        </Text>
        <View style={[styles.statusBadge, styles[`status${transaction.status}`]]}>
          <Text style={styles.statusText}>
            {transaction.status}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  details: {
    flex: 1,
  },
  title: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  date: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    marginBottom: SPACING.xs,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  statusBadge: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statuscompleted: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  statuspending: {
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
  },
  statusfailed: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  statusText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});

export default TransactionItem;