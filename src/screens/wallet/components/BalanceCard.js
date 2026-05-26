import React, { useRef } from 'react'; 
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../../utils/theme';

const BalanceCard = ({ balance = 0, onDeposit, onWithdraw }) => {
  
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.background]} 
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.header}>
          <Text style={styles.label}>Wallet Balance</Text>
          <Icon name="credit-card" size={24} color={COLORS.text} />
        </View>

      
        <Text style={styles.balance}>
          ETB {Number(balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={onDeposit}
          >
            <View style={styles.actionGradient}>
              <Icon name="arrow-down-circle" size={20} color={COLORS.secondary} />
              <Text style={styles.actionText}>Deposit</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={onWithdraw}
          >
            <View style={styles.actionGradient}>
              <Icon name="arrow-up-circle" size={20} color={COLORS.secondary} />
              <Text style={styles.actionText}>Withdraw</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Decorative Circles */}
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: SPACING.lg,
    borderRadius: 20,
    ...SHADOWS.medium,
  },
  card: {
    padding: SPACING.xl,
    borderRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  label: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    opacity: 0.8,
  },
  balance: {
    color: COLORS.text,
    fontSize: 38,
    fontWeight: '800',
    marginVertical: SPACING.md,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  actionText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  circle: {
    position: 'absolute',
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  circle1: {
    top: -40,
    right: -40,
    width: 120,
    height: 120,
  },
  circle2: {
    bottom: -60,
    left: -20,
    width: 160,
    height: 160,
  },
});

export default BalanceCard;