import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../context/AuthContext';
import { usePremium } from '../../context/PremiumContext';
import PremiumBadge from './components/PremiumBadge';
import AnalyticsCard from './components/AnalyticsCard';
import LiveIndicator from './components/LiveIndicator';
import MonetizationMetrics from './components/MonetizationMetrics';
import SubscriptionTierCard from './components/SubscriptionTierCard';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';
import { PREMIUM_TYPES, PREMIUM_BADGE_COLORS } from '../../constants';

const { width } = Dimensions.get('window');

const PremiumProfileScreen = ({ navigation, route }) => {
  const { userId } = route.params || {};
  const { user } = useAuth();
  const { 
    premiumProfile, 
    analytics, 
    liveStatus,
    subscriptions,
    earnings,
    loadPremiumProfile,
    isLoading 
  } = usePremium();

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const scrollY = new Animated.Value(0);

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [400, 150],
    extrapolate: 'clamp',
  });

  const avatarScale = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [1, 0.6],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 150],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  useEffect(() => {
    loadPremiumProfile(userId);
  }, [userId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPremiumProfile(userId, true);
    setRefreshing(false);
  };

  const handleAction = (action) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    switch (action) {
      case 'live':
        navigation.navigate('LiveStream');
        break;
      case 'dashboard':
        navigation.navigate('CreatorDashboard');
        break;
      case 'monetization':
        navigation.navigate('Monetization');
        break;
      case 'content':
        navigation.navigate('ContentManager');
        break;
    }
  };

  const renderHeader = () => (
    <Animated.View style={[styles.headerContainer, { height: headerHeight }]}>
      {/* Cover Image */}
      <Image
        source={{ uri: premiumProfile?.coverImage || 'https://via.placeholder.com/800x400' }}
        style={styles.coverImage}
      />

      {/* Gradient Overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.coverGradient}
      />

      {/* Premium Badge */}
      <Animated.View style={[styles.premiumBadgeContainer, { opacity: headerOpacity }]}>
        <PremiumBadge 
          type={premiumProfile?.premiumType}
          size="large"
        />
      </Animated.View>

      {/* Profile Info */}
      <Animated.View style={[styles.profileInfo, { transform: [{ scale: avatarScale }] }]}>
        <View style={styles.avatarContainer}>
          <Image
            source={{ uri: premiumProfile?.avatar || 'https://via.placeholder.com/120' }}
            style={styles.avatar}
          />
          {liveStatus === 'live' && <LiveIndicator style={styles.liveBadge} />}
        </View>

        <Text style={styles.name}>{premiumProfile?.name}</Text>
        <Text style={styles.username}>@{premiumProfile?.username}</Text>

        {premiumProfile?.bio && (
          <Text style={styles.bio}>{premiumProfile.bio}</Text>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.primaryButton]}
            onPress={() => handleAction('live')}
          >
            <Icon name="video" size={20} color={COLORS.text} />
            <Text style={styles.actionButtonText}>Go Live</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => handleAction('dashboard')}
          >
            <Icon name="bar-chart-2" size={20} color={COLORS.text} />
            <Text style={styles.actionButtonText}>Dashboard</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => handleAction('monetization')}
          >
            <Icon name="dollar-sign" size={20} color={COLORS.text} />
            <Text style={styles.actionButtonText}>Earnings</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{premiumProfile?.followersCount || 0}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{premiumProfile?.subscribersCount || 0}</Text>
            <Text style={styles.statLabel}>Subscribers</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{premiumProfile?.totalViews || 0}</Text>
            <Text style={styles.statLabel}>Views</Text>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      {['overview', 'content', 'subscriptions', 'analytics'].map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[styles.tab, activeTab === tab && styles.activeTab]}
          onPress={() => setActiveTab(tab)}
        >
          <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverview = () => (
    <View style={styles.tabContent}>
      {/* Quick Analytics */}
      <View style={styles.quickAnalytics}>
        <AnalyticsCard
          title="Today's Views"
          value={analytics?.todayViews || 0}
          change={analytics?.viewsChange}
          icon="eye"
          color="#2196F3"
        />
        <AnalyticsCard
          title="Earnings"
          value={`$${analytics?.todayEarnings || 0}`}
          change={analytics?.earningsChange}
          icon="dollar-sign"
          color="#4CAF50"
        />
        <AnalyticsCard
          title="New Followers"
          value={analytics?.newFollowers || 0}
          change={analytics?.followersChange}
          icon="users"
          color="#FF6B6B"
        />
      </View>

      {/* Live Preview */}
      {liveStatus === 'live' && (
        <TouchableOpacity style={styles.livePreview} onPress={() => handleAction('live')}>
          <Image
            source={{ uri: premiumProfile?.livePreview || 'https://via.placeholder.com/400x200' }}
            style={styles.livePreviewImage}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.livePreviewOverlay}
          >
            <View style={styles.livePreviewInfo}>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
              <Text style={styles.viewerCount}>{analytics?.liveViewers || 0} watching</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Subscription Tiers */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Subscription Tiers</Text>
          <TouchableOpacity onPress={() => navigation.navigate('SubscriptionManager')}>
            <Text style={styles.sectionAction}>Manage</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {subscriptions?.tiers?.map((tier, index) => (
            <SubscriptionTierCard key={index} tier={tier} />
          ))}
        </ScrollView>
      </View>

      {/* Recent Earnings */}
      <MonetizationMetrics earnings={earnings} />
    </View>
  );

  const renderContent = () => (
    <View style={styles.tabContent}>
      <Text>Content Manager Coming Soon</Text>
    </View>
  );

  const renderSubscriptions = () => (
    <View style={styles.tabContent}>
      <Text>Subscriptions Manager Coming Soon</Text>
    </View>
  );

  const renderAnalytics = () => (
    <View style={styles.tabContent}>
      <Text>Advanced Analytics Coming Soon</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {renderHeader()}
        {renderTabs()}
        
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'content' && renderContent()}
        {activeTab === 'subscriptions' && renderSubscriptions()}
        {activeTab === 'analytics' && renderAnalytics()}
      </Animated.ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => handleAction('live')}
      >
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientEnd]}
          style={styles.fabGradient}
        >
          <Icon name="video" size={24} color={COLORS.text} />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    overflow: 'hidden',
  },
  coverImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  coverGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
  },
  premiumBadgeContainer: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
  },
  profileInfo: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  liveBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  name: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  username: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  bio: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.xl,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 25,
    gap: SPACING.sm,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: SPACING.md,
    borderRadius: 30,
    backdropFilter: 'blur(10px)',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  tabsContainer: {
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
  tabContent: {
    padding: SPACING.lg,
  },
  quickAnalytics: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  livePreview: {
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
  },
  livePreviewImage: {
    width: '100%',
    height: '100%',
  },
  livePreviewOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    justifyContent: 'flex-end',
    padding: SPACING.md,
  },
  livePreviewInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    gap: SPACING.xs,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.text,
  },
  liveText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  viewerCount: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  sectionAction: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    ...SHADOWS.large,
  },
  fabGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PremiumProfileScreen;