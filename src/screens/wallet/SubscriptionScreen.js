import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useWallet } from '../../context/WalletContext';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';
import { format, differenceInDays } from 'date-fns';

const SubscriptionsScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('active'); // active, expired, all
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTier, setSelectedTier] = useState(null);

  const { 
    mySubscriptions, 
    mySubscribers, 
    loadMySubscriptions, 
    loadMySubscribers,
    cancelSubscription,
    isLoading 
  } = useWallet();

  const { user } = useAuth();
  const isCreator = user?.isCreator || false;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await loadMySubscriptions();
    if (isCreator) {
      await loadMySubscribers();
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCancelSubscription = (subscription) => {
    Alert.alert(
      'Cancel Subscription',
      `Are you sure you want to cancel your subscription to ${subscription.creator.name}? You will lose access to exclusive content at the end of your billing period.`,
      [
        { text: 'Keep Subscription', style: 'cancel' },
        { 
          text: 'Cancel', 
          onPress: async () => {
            const result = await cancelSubscription(subscription.id);
            if (result.success) {
              Alert.alert('Success', 'Subscription cancelled successfully');
            }
          },
          style: 'destructive'
        },
      ]
    );
  };

  const getFilteredSubscriptions = () => {
    const now = new Date();
    switch (activeTab) {
      case 'active':
        return mySubscriptions.filter(sub => 
          sub.status === 'active' && new Date(sub.expiresAt) > now
        );
      case 'expired':
        return mySubscriptions.filter(sub => 
          sub.status === 'cancelled' || new Date(sub.expiresAt) <= now
        );
      default:
        return mySubscriptions;
    }
  };

  const renderSubscriptionItem = ({ item }) => {
    const daysLeft = differenceInDays(new Date(item.expiresAt), new Date());
    const isExpiringSoon = daysLeft <= 7 && daysLeft > 0;

    return (
      <TouchableOpacity
        style={styles.subscriptionCard}
        onPress={() => navigation.navigate('SubscriptionDetail', { subscription: item })}
      >
        <Image
          source={{ uri: item.creator.avatar || 'https://via.placeholder.com/60' }}
          style={styles.creatorAvatar}
        />

        <View style={styles.subscriptionInfo}>
          <View style={styles.subscriptionHeader}>
            <Text style={styles.creatorName}>{item.creator.name}</Text>
            <View style={[styles.statusBadge, styles[`status${item.status}`]]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>

          <Text style={styles.tierName}>{item.tier.name}</Text>
          
          <View style={styles.subscriptionDetails}>
            <View style={styles.detailItem}>
              <Icon name="calendar" size={14} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>
                Renews {format(new Date(item.renewsAt), 'MMM d, yyyy')}
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Icon name="credit-card" size={14} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>${item.tier.price}/month</Text>
            </View>

            {daysLeft > 0 && (
              <View style={[styles.detailItem, isExpiringSoon && styles.expiringSoon]}>
                <Icon 
                  name="clock" 
                  size={14} 
                  color={isExpiringSoon ? COLORS.warning : COLORS.textSecondary} 
                />
                <Text style={[
                  styles.detailText,
                  isExpiringSoon && styles.expiringSoonText
                ]}>
                  {daysLeft} days left
                </Text>
              </View>
            )}
          </View>
        </View>

        {item.status === 'active' && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleCancelSubscription(item)}
          >
            <Icon name="x-circle" size={20} color={COLORS.error} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  const renderSubscriberItem = ({ item }) => (
    <TouchableOpacity
      style={styles.subscriberCard}
      onPress={() => navigation.navigate('Profile', { userId: item.user.id })}
    >
      <Image
        source={{ uri: item.user.avatar || 'https://via.placeholder.com/50' }}
        style={styles.subscriberAvatar}
      />

      <View style={styles.subscriberInfo}>
        <Text style={styles.subscriberName}>{item.user.name}</Text>
        <Text style={styles.subscriberUsername}>@{item.user.username}</Text>
        
        <View style={styles.subscriberMeta}>
          <View style={styles.metaItem}>
            <Icon name="star" size={12} color={COLORS.primary} />
            <Text style={styles.metaText}>{item.tier.name}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Icon name="calendar" size={12} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>
              Since {format(new Date(item.createdAt), 'MMM yyyy')}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.subscriberAmount}>
        <Text style={styles.amountText}>${item.tier.price}/mo</Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Icon 
        name={isCreator ? 'users' : 'star'} 
        size={60} 
        color={COLORS.textMuted} 
      />
      <Text style={styles.emptyTitle}>
        {isCreator ? 'No Subscribers Yet' : 'No Subscriptions'}
      </Text>
      <Text style={styles.emptyText}>
        {isCreator 
          ? 'When someone subscribes to you, they\'ll appear here'
          : 'Subscribe to creators to support them and get exclusive content'}
      </Text>
      {!isCreator && (
        <TouchableOpacity
          style={styles.exploreButton}
          onPress={() => navigation.navigate('Explore')}
        >
          <Text style={styles.exploreButtonText}>Explore Creators</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (isCreator && activeTab === 'subscribers') {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Subscribers</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Earnings Summary */}
        <View style={styles.earningsCard}>
          <Text style={styles.earningsLabel}>Monthly Earnings</Text>
          <Text style={styles.earningsAmount}>
            ${mySubscribers.reduce((sum, sub) => sum + sub.tier.price, 0).toFixed(2)}
          </Text>
          <Text style={styles.earningsSubtext}>
            from {mySubscribers.length} active subscribers
          </Text>
        </View>

        <FlatList
          data={mySubscribers}
          renderItem={renderSubscriberItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={renderEmpty}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Subscriptions</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('Explore')}
        >
          <Icon name="plus" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['active', 'expired', 'all'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && styles.activeTab,
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats Summary */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {mySubscriptions.filter(s => s.status === 'active').length}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            ${mySubscriptions.reduce((sum, s) => sum + (s.status === 'active' ? s.tier.price : 0), 0).toFixed(2)}
          </Text>
          <Text style={styles.statLabel}>Monthly</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {mySubscriptions.length}
          </Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
      </View>

      <FlatList
        data={getFilteredSubscriptions()}
        renderItem={renderSubscriptionItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={
          isLoading ? (
            <View style={styles.footer}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : null
        }
      />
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    margin: SPACING.md,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  list: {
    padding: SPACING.md,
  },
  subscriptionCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  creatorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: SPACING.md,
  },
  subscriptionInfo: {
    flex: 1,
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
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 12,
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
    marginBottom: SPACING.sm,
  },
  subscriptionDetails: {
    gap: SPACING.xs,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  detailText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  expiringSoon: {
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  expiringSoonText: {
    color: COLORS.warning,
  },
  cancelButton: {
    padding: SPACING.sm,
  },
  subscriberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subscriberAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: SPACING.md,
  },
  subscriberInfo: {
    flex: 1,
  },
  subscriberName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  subscriberUsername: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  subscriberMeta: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  metaText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  subscriberAmount: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  amountText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  earningsCard: {
    backgroundColor: COLORS.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: 16,
  },
  earningsLabel: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    opacity: 0.9,
    marginBottom: SPACING.xs,
  },
  earningsAmount: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  earningsSubtext: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    opacity: 0.9,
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
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  exploreButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 25,
  },
  exploreButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  footer: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
});

export default SubscriptionsScreen;