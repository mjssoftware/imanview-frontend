import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { usePremium } from '../../context/PremiumContext';
import { useWallet } from '../../context/WalletContext';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';

const { width } = Dimensions.get('window');

const MonetizationScreen = ({ navigation }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('paypal');

  const { earnings, requestPayout } = usePremium();
  const { balance } = useWallet();

  const earningsData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      data: earnings?.monthlyEarnings || [650, 890, 1200, 1450, 2100, 2800],
    }],
  };

  const chartConfig = {
    backgroundColor: COLORS.surface,
    backgroundGradientFrom: COLORS.surface,
    backgroundGradientTo: COLORS.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16,
    },
  };

  const handleRequestPayout = async () => {
    if (!payoutAmount || parseFloat(payoutAmount) < 10) {
      Alert.alert('Error', 'Minimum payout amount is $10');
      return;
    }

    if (parseFloat(payoutAmount) > balance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const result = await requestPayout(parseFloat(payoutAmount), selectedMethod);
    
    if (result.success) {
      Alert.alert(
        'Payout Requested',
        `Your payout of $${payoutAmount} has been requested. It will be processed within 1-3 business days.`
      );
      setShowPayoutModal(false);
      setPayoutAmount('');
    }
  };

  const renderHeader = () => (
    <LinearGradient
      colors={[COLORS.success + '20', COLORS.background]}
      style={styles.header}
    >
      <View style={styles.headerTop}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Monetization</Text>
        <TouchableOpacity
          style={styles.payoutButton}
          onPress={() => setShowPayoutModal(true)}
        >
          <Icon name="dollar-sign" size={20} color={COLORS.text} />
          <Text style={styles.payoutButtonText}>Request Payout</Text>
        </TouchableOpacity>
      </View>

      {/* Balance Overview */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>${balance?.toFixed(2) || '0.00'}</Text>
        <View style={styles.balanceDetails}>
          <View style={styles.balanceDetail}>
            <Text style={styles.balanceDetailLabel}>Pending</Text>
            <Text style={styles.balanceDetailValue}>${earnings?.pending || '0'}</Text>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceDetail}>
            <Text style={styles.balanceDetailLabel}>Total Earned</Text>
            <Text style={styles.balanceDetailValue}>${earnings?.total || '0'}</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );

  const renderPeriodSelector = () => (
    <View style={styles.periodSelector}>
      {['week', 'month', 'year', 'all'].map((period) => (
        <TouchableOpacity
          key={period}
          style={[
            styles.periodButton,
            selectedPeriod === period && styles.periodButtonActive,
          ]}
          onPress={() => setSelectedPeriod(period)}
        >
          <Text
            style={[
              styles.periodButtonText,
              selectedPeriod === period && styles.periodButtonTextActive,
            ]}
          >
            {period.charAt(0).toUpperCase() + period.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderEarningsChart = () => (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>Earnings Overview</Text>
      <LineChart
        data={earningsData}
        width={width - SPACING.lg * 2}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
      />
    </View>
  );

  const renderRevenueSources = () => (
    <View style={styles.sourcesCard}>
      <Text style={styles.sourcesTitle}>Revenue Sources</Text>
      
      <View style={styles.sourceItem}>
        <View style={[styles.sourceIcon, { backgroundColor: '#4CAF50' + '20' }]}>
          <Icon name="star" size={20} color="#4CAF50" />
        </View>
        <View style={styles.sourceInfo}>
          <Text style={styles.sourceName}>Subscriptions</Text>
          <Text style={styles.sourceCount}>245 subscribers</Text>
        </View>
        <Text style={styles.sourceAmount}>$1,245.50</Text>
      </View>

      <View style={styles.sourceItem}>
        <View style={[styles.sourceIcon, { backgroundColor: '#FF6B6B' + '20' }]}>
          <Icon name="gift" size={20} color="#FF6B6B" />
        </View>
        <View style={styles.sourceInfo}>
          <Text style={styles.sourceName}>Gifts</Text>
          <Text style={styles.sourceCount}>156 gifts received</Text>
        </View>
        <Text style={styles.sourceAmount}>$450.00</Text>
      </View>

      <View style={styles.sourceItem}>
        <View style={[styles.sourceIcon, { backgroundColor: '#FFC107' + '20' }]}>
          <Icon name="heart" size={20} color="#FFC107" />
        </View>
        <View style={styles.sourceInfo}>
          <Text style={styles.sourceName}>Tips</Text>
          <Text style={styles.sourceCount}>89 tips</Text>
        </View>
        <Text style={styles.sourceAmount}>$234.50</Text>
      </View>

      <View style={styles.sourceItem}>
        <View style={[styles.sourceIcon, { backgroundColor: '#2196F3' + '20' }]}>
          <Icon name="briefcase" size={20} color="#2196F3" />
        </View>
        <View style={styles.sourceInfo}>
          <Text style={styles.sourceName}>Brand Deals</Text>
          <Text style={styles.sourceCount}>3 active deals</Text>
        </View>
        <Text style={styles.sourceAmount}>$1,500.00</Text>
      </View>
    </View>
  );

  const renderPayoutHistory = () => (
    <View style={styles.historyCard}>
      <View style={styles.historyHeader}>
        <Text style={styles.historyTitle}>Payout History</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      {[1, 2, 3].map((item) => (
        <View key={item} style={styles.historyItem}>
          <View style={styles.historyInfo}>
            <Text style={styles.historyDate}>Mar {10 - item}, 2024</Text>
            <Text style={styles.historyMethod}>PayPal</Text>
          </View>
          <Text style={styles.historyAmount}>$150.00</Text>
          <View style={[styles.historyStatus, { backgroundColor: COLORS.success + '20' }]}>
            <Text style={[styles.historyStatusText, { color: COLORS.success }]}>
              Completed
            </Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderPayoutModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Request Payout</Text>
          <TouchableOpacity onPress={() => setShowPayoutModal(false)}>
            <Icon name="x" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.modalBody}>
          <Text style={styles.modalLabel}>Amount ($)</Text>
          <TextInput
            style={styles.modalInput}
            value={payoutAmount}
            onChangeText={setPayoutAmount}
            keyboardType="numeric"
            placeholder="Enter amount"
            placeholderTextColor={COLORS.textMuted}
            autoFocus
          />

          <Text style={styles.modalLabel}>Payout Method</Text>
          <TouchableOpacity
            style={[styles.methodButton, selectedMethod === 'paypal' && styles.methodButtonActive]}
            onPress={() => setSelectedMethod('paypal')}
          >
            <Icon name="credit-card" size={20} color={selectedMethod === 'paypal' ? COLORS.text : COLORS.textSecondary} />
            <Text style={[styles.methodText, selectedMethod === 'paypal' && styles.methodTextActive]}>
              PayPal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.methodButton, selectedMethod === 'bank' && styles.methodButtonActive]}
            onPress={() => setSelectedMethod('bank')}
          >
            <Icon name="landmark" size={20} color={selectedMethod === 'bank' ? COLORS.text : COLORS.textSecondary} />
            <Text style={[styles.methodText, selectedMethod === 'bank' && styles.methodTextActive]}>
              Bank Transfer
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.methodButton, selectedMethod === 'crypto' && styles.methodButtonActive]}
            onPress={() => setSelectedMethod('crypto')}
          >
            <Icon name="bitcoin" size={20} color={selectedMethod === 'crypto' ? COLORS.text : COLORS.textSecondary} />
            <Text style={[styles.methodText, selectedMethod === 'crypto' && styles.methodTextActive]}>
              Cryptocurrency
            </Text>
          </TouchableOpacity>

          <View style={styles.modalNote}>
            <Icon name="info" size={16} color={COLORS.textSecondary} />
            <Text style={styles.modalNoteText}>
              Payouts are processed within 1-3 business days. Minimum payout: $10
            </Text>
          </View>
        </View>

        <View style={styles.modalFooter}>
          <TouchableOpacity
            style={styles.modalCancelButton}
            onPress={() => setShowPayoutModal(false)}
          >
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalConfirmButton}
            onPress={handleRequestPayout}
          >
            <Text style={styles.modalConfirmText}>Request Payout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {renderHeader()}
        {renderPeriodSelector()}
        {renderEarningsChart()}
        {renderRevenueSources()}
        {renderPayoutHistory()}
      </ScrollView>

      {showPayoutModal && renderPayoutModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  payoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    gap: SPACING.xs,
  },
  payoutButtonText: {
    color: COLORS.success,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  balanceCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  balanceLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  balanceAmount: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
  },
  balanceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  balanceDetail: {
    alignItems: 'center',
  },
  balanceDetailLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginBottom: SPACING.xs,
  },
  balanceDetailValue: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  balanceDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  periodSelector: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 25,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: 21,
  },
  periodButtonActive: {
    backgroundColor: COLORS.success,
  },
  periodButtonText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  periodButtonTextActive: {
    color: COLORS.text,
    fontWeight: '600',
  },
  chartCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chartTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  sourcesCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sourcesTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  sourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  sourceInfo: {
    flex: 1,
  },
  sourceName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    marginBottom: SPACING.xs,
  },
  sourceCount: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  sourceAmount: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  historyCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  historyTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  viewAllText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  historyInfo: {
    flex: 1,
  },
  historyDate: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    marginBottom: SPACING.xs,
  },
  historyMethod: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  historyAmount: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginRight: SPACING.md,
  },
  historyStatus: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 12,
  },
  historyStatusText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.lg,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalBody: {
    marginBottom: SPACING.lg,
  },
  modalLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  methodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  methodButtonActive: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.success + '10',
  },
  methodText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  methodTextActive: {
    color: COLORS.success,
    fontWeight: '600',
  },
  modalNote: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: 12,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  modalNoteText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalCancelText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  modalConfirmButton: {
    flex: 1,
    backgroundColor: COLORS.success,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalConfirmText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default MonetizationScreen;