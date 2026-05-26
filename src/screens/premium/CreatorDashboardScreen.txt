import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { usePremium } from '../../context/PremiumContext';
import AnalyticsCard from './components/AnalyticsCard';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';

const { width } = Dimensions.get('window');

const CreatorDashboardScreen = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('week'); // day, week, month, year
  const [selectedMetric, setSelectedMetric] = useState('views');

  const { analytics, loadAnalytics } = usePremium();

  useEffect(() => {
    loadAnalytics(timeRange);
  }, [timeRange]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics(timeRange, true);
    setRefreshing(false);
  };

  const handleMetricChange = (metric) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedMetric(metric);
  };

  // Chart data
  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: analytics?.viewsOverTime || [65, 78, 90, 85, 95, 110, 120],
      color: (opacity = 1) => `rgba(138, 43, 226, ${opacity})`,
      strokeWidth: 2,
    }],
  };

  const chartConfig = {
    backgroundColor: COLORS.surface,
    backgroundGradientFrom: COLORS.surface,
    backgroundGradientTo: COLORS.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(138, 43, 226, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: COLORS.primary,
    },
  };

  const pieData = [
    {
      name: 'Subscriptions',
      population: analytics?.revenueBySource?.subscriptions || 45,
      color: '#4CAF50',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
    {
      name: 'Gifts',
      population: analytics?.revenueBySource?.gifts || 30,
      color: '#FF6B6B',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
    {
      name: 'Tips',
      population: analytics?.revenueBySource?.tips || 15,
      color: '#FFC107',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
    {
      name: 'Brand Deals',
      population: analytics?.revenueBySource?.brandDeals || 10,
      color: '#2196F3',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
  ];

  const renderHeader = () => (
    <LinearGradient
      colors={[COLORS.primary + '20', COLORS.background]}
      style={styles.header}
    >
      <View style={styles.headerTop}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Creator Dashboard</Text>
        <TouchableOpacity style={styles.exportButton}>
          <Icon name="download" size={20} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Time Range Selector */}
      <View style={styles.timeRangeContainer}>
        {['day', 'week', 'month', 'year'].map((range) => (
          <TouchableOpacity
            key={range}
            style={[
              styles.timeRangeButton,
              timeRange === range && styles.timeRangeActive,
            ]}
            onPress={() => setTimeRange(range)}
          >
            <Text
              style={[
                styles.timeRangeText,
                timeRange === range && styles.timeRangeTextActive,
              ]}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Key Metrics */}
      <View style={styles.keyMetrics}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Total Views</Text>
          <Text style={styles.metricValue}>{analytics?.totalViews || '124.5K'}</Text>
          <Text style={[styles.metricChange, { color: COLORS.success }]}>
            +12.3%
          </Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Total Earnings</Text>
          <Text style={styles.metricValue}>${analytics?.totalEarnings || '3,450'}</Text>
          <Text style={[styles.metricChange, { color: COLORS.success }]}>
            +8.7%
          </Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Engagement</Text>
          <Text style={styles.metricValue}>{analytics?.engagementRate || '4.8%'}</Text>
          <Text style={[styles.metricChange, { color: COLORS.success }]}>
            +2.1%
          </Text>
        </View>
      </View>
    </LinearGradient>
  );

  const renderMetricSelector = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.metricSelector}
      contentContainerStyle={styles.metricSelectorContent}
    >
      {['views', 'likes', 'comments', 'shares', 'followers'].map((metric) => (
        <TouchableOpacity
          key={metric}
          style={[
            styles.metricChip,
            selectedMetric === metric && styles.metricChipActive,
          ]}
          onPress={() => handleMetricChange(metric)}
        >
          <Text
            style={[
              styles.metricChipText,
              selectedMetric === metric && styles.metricChipTextActive,
            ]}
          >
            {metric.charAt(0).toUpperCase() + metric.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderOverviewCards = () => (
    <View style={styles.overviewCards}>
      <AnalyticsCard
        title="Today's Views"
        value={analytics?.todayViews || 1250}
        change={15}
        icon="eye"
        color="#2196F3"
      />
      <AnalyticsCard
        title="Today's Earnings"
        value={`$${analytics?.todayEarnings || 45.50}`}
        change={8}
        icon="dollar-sign"
        color="#4CAF50"
      />
      <AnalyticsCard
        title="New Followers"
        value={analytics?.newFollowers || 23}
        change={12}
        icon="users"
        color="#FF6B6B"
      />
    </View>
  );

  const renderChart = () => (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>
        {selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)} Over Time
      </Text>
      <LineChart
        data={chartData}
        width={width - SPACING.lg * 2}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
      />
    </View>
  );

  const renderRevenueBreakdown = () => (
    <View style={styles.revenueCard}>
      <Text style={styles.revenueTitle}>Revenue Breakdown</Text>
      <View style={styles.revenueContent}>
        <PieChart
          data={pieData}
          width={width - SPACING.lg * 2}
          height={200}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
        />
      </View>
    </View>
  );

  const renderTopContent = () => (
    <View style={styles.topContentCard}>
      <View style={styles.topContentHeader}>
        <Text style={styles.topContentTitle}>Top Performing Content</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      {[1, 2, 3].map((item) => (
        <TouchableOpacity key={item} style={styles.topContentItem}>
          <View style={styles.topContentRank}>
            <Text style={styles.rankText}>{item}</Text>
          </View>
          <View style={styles.topContentInfo}>
            <Text style={styles.topContentName}>Video Title {item}</Text>
            <Text style={styles.topContentStats}>
              {12500 - item * 1000} views • ${450 - item * 50} earned
            </Text>
          </View>
          <Icon name="chevron-right" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.quickActions}>
      <Text style={styles.quickActionsTitle}>Quick Actions</Text>
      <View style={styles.quickActionsGrid}>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('LiveStream')}
        >
          <LinearGradient
            colors={[COLORS.error + '20', COLORS.error + '05']}
            style={styles.quickActionGradient}
          >
            <Icon name="video" size={24} color={COLORS.error} />
            <Text style={styles.quickActionText}>Go Live</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('ContentManager')}
        >
          <LinearGradient
            colors={[COLORS.primary + '20', COLORS.primary + '05']}
            style={styles.quickActionGradient}
          >
            <Icon name="film" size={24} color={COLORS.primary} />
            <Text style={styles.quickActionText}>Manage Content</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('Monetization')}
        >
          <LinearGradient
            colors={[COLORS.success + '20', COLORS.success + '05']}
            style={styles.quickActionGradient}
          >
            <Icon name="dollar-sign" size={24} color={COLORS.success} />
            <Text style={styles.quickActionText}>Earnings</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('AudienceInsights')}
        >
          <LinearGradient
            colors={[COLORS.warning + '20', COLORS.warning + '05']}
            style={styles.quickActionGradient}
          >
            <Icon name="users" size={24} color={COLORS.warning} />
            <Text style={styles.quickActionText}>Audience</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {renderHeader()}
        {renderMetricSelector()}
        {renderOverviewCards()}
        {renderChart()}
        {renderRevenueBreakdown()}
        {renderTopContent()}
        {renderQuickActions()}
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
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.lg,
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
  exportButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 25,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: 21,
  },
  timeRangeActive: {
    backgroundColor: COLORS.primary,
  },
  timeRangeText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  timeRangeTextActive: {
    color: COLORS.text,
    fontWeight: '600',
  },
  keyMetrics: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.md,
    ...SHADOWS.small,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginBottom: SPACING.xs,
  },
  metricValue: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  metricChange: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  metricDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  metricSelector: {
    maxHeight: 50,
    marginVertical: SPACING.md,
  },
  metricSelectorContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  metricChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  metricChipText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  metricChipTextActive: {
    color: COLORS.text,
    fontWeight: '600',
  },
  overviewCards: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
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
  revenueCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  revenueTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  revenueContent: {
    alignItems: 'center',
  },
  topContentCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  topContentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  topContentTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  viewAllText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
  topContentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topContentRank: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  rankText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  topContentInfo: {
    flex: 1,
  },
  topContentName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    marginBottom: SPACING.xs,
  },
  topContentStats: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  quickActions: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  quickActionsTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  quickAction: {
    width: '48%',
  },
  quickActionGradient: {
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickActionText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.sm,
  },
});

export default CreatorDashboardScreen;