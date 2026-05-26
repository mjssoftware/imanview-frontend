import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useWallet } from '../../context/WalletContext';
import BalanceCard from './components/BalanceCard';
import TransactionItem from './components/TransactionItem';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const WalletScreen = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('transactions');
  
  const {
    balance,
    transactions,
    mySubscriptions,
    mySubscribers,
    isLoading,
    hasMoreTransactions,
    loadTransactions,
    refreshWallet,
  } = useWallet();

  useEffect(() => {
    loadTransactions(true);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshWallet();
    await loadTransactions(true);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMoreTransactions) {
      loadTransactions();
    }
  };

  const renderTransactionItem = ({ item }) => (
    <TransactionItem
      transaction={item}
      onPress={(transaction) => {
        navigation.navigate('TransactionDetail', { transaction });
      }}
    />
  );

  const renderSubscriptionItem = ({ item }) => (
    <TouchableOpacity style={styles.subscriptionItem}>
      <View style={styles.subscriptionHeader}>
        <Text style={styles.creatorName}>{item.creator.name}</Text>
        <View style={[styles.statusBadge, styles[`status${item.status}`]]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.tierName}>{item.tier.name}</Text>
      <Text style={styles.subscriptionPrice}>ETB {item.tier.price}/month</Text>
      <Text style={styles.subscriptionDate}>
        Renews on {new Date(item.renewsAt).toLocaleDateString()}
      </Text>
    </TouchableOpacity>
  );

  const renderSubscriberItem = ({ item }) => (
    <View style={styles.subscriberItem}>
      <View style={styles.subscriberInfo}>
        <View style={styles.subscriberAvatar}>
          <Text style={styles.subscriberInitial}>
            {item.user.name.charAt(0)}
          </Text>
        </View>
        <View>
          <Text style={styles.subscriberName}>{item.user.name}</Text>
          <Text style={styles.subscriberSince}>
            Subscribed since {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </View>
      </View>
      <View style={styles.subscriberTier}>
        <Text style={styles.subscriberTierName}>{item.tier.name}</Text>
        <Text style={styles.subscriberTierPrice}>ETB {item.tier.price}/mo</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wallet</Text>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => navigation.navigate('WalletSettings')}
        >
          <Icon name="settings" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Balance Card */}
        <BalanceCard
          balance={balance}
          onDeposit={() => navigation.navigate('Deposit')}
          onWithdraw={() => navigation.navigate('Withdraw')}
        />

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => navigation.navigate('Gifts')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.secondary }]}>
              <Icon name="gift" size={24} color={COLORS.text} />
            </View>
            <Text style={styles.quickActionText}>Gift Store</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => navigation.navigate('Subscriptions')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.primary }]}>
              <Icon name="star" size={24} color={COLORS.text} />
            </View>
            <Text style={styles.quickActionText}>Subscriptions</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => navigation.navigate('Earnings')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: COLORS.success }]}>
              <Icon name="trending-up" size={24} color={COLORS.text} />
            </View>
            <Text style={styles.quickActionText}>Earnings</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'transactions' && styles.activeTab]}
            onPress={() => setActiveTab('transactions')}
          >
            <Text style={[styles.tabText, activeTab === 'transactions' && styles.activeTabText]}>
              Transactions
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'subscriptions' && styles.activeTab]}
            onPress={() => setActiveTab('subscriptions')}
          >
            <Text style={[styles.tabText, activeTab === 'subscriptions' && styles.activeTabText]}>
              Subscriptions
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'subscribers' && styles.activeTab]}
            onPress={() => setActiveTab('subscribers')}
          >
            <Text style={[styles.tabText, activeTab === 'subscribers' && styles.activeTabText]}>
              Subscribers
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'transactions' && (
          <FlatList
            data={transactions}
            renderItem={renderTransactionItem}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.transactionsList}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Icon name="credit-card" size={50} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>No transactions yet</Text>
                <Text style={styles.emptyText}>
                  Your transactions will appear here
                </Text>
              </View>
            }
          />
        )}

        {activeTab === 'subscriptions' && (
          <FlatList
            data={mySubscriptions}
            renderItem={renderSubscriptionItem}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.subscriptionsList}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Icon name="star" size={50} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>No subscriptions yet</Text>
                <Text style={styles.emptyText}>
                  Subscribe to creators to support them
                </Text>
              </View>
            }
          />
        )}

        {activeTab === 'subscribers' && (
          <FlatList
            data={mySubscribers}
            renderItem={renderSubscriberItem}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.subscribersList}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Icon name="users" size={50} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>No subscribers yet</Text>
                <Text style={styles.emptyText}>
                  When someone subscribes, they'll appear here
                </Text>
              </View>
            }
          />
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  quickAction: {
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  quickActionText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.md,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  transactionsList: {
    paddingHorizontal: SPACING.lg,
  },
  subscriptionsList: {
    paddingHorizontal: SPACING.lg,
  },
  subscribersList: {
    paddingHorizontal: SPACING.lg,
  },
  subscriptionItem: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  creatorName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusactive: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  statuscancelled: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  statusexpired: {
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
  },
  statusText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  tierName: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  subscriptionPrice: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  subscriptionDate: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
  subscriberItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subscriberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subscriberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  subscriberInitial: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
  },
  subscriberName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
  },
  subscriberSince: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
  subscriberTier: {
    alignItems: 'flex-end',
  },
  subscriberTierName: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  subscriberTierPrice: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
  },
});

export default WalletScreen;