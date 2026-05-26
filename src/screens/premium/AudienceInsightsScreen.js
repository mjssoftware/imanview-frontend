import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';

const { width } = Dimensions.get('window');

const AudienceInsightsScreen = ({ navigation }) => {
  const [timeRange, setTimeRange] = useState('week');

  // Mock data - replace with actual data
  const demographicsData = [
    {
      name: '18-24',
      population: 35,
      color: '#4CAF50',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
    {
      name: '25-34',
      population: 40,
      color: '#2196F3',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
    {
      name: '35-44',
      population: 15,
      color: '#FFC107',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
    {
      name: '45+',
      population: 10,
      color: '#FF6B6B',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
  ];

  const genderData = [
    {
      name: 'Male',
      population: 55,
      color: '#2196F3',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
    {
      name: 'Female',
      population: 42,
      color: '#FF6B6B',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
    {
      name: 'Other',
      population: 3,
      color: '#4CAF50',
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    },
  ];

  const locationsData = {
    labels: ['USA', 'UK', 'Canada', 'Australia', 'India', 'Brazil'],
    datasets: [{
      data: [45, 20, 15, 10, 7, 3],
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
  };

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
        <Text style={styles.headerTitle}>Audience Insights</Text>
        <TouchableOpacity style={styles.exportButton}>
          <Icon name="download" size={20} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Key Metrics */}
      <View style={styles.keyMetrics}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Total Followers</Text>
          <Text style={styles.metricValue}>124.5K</Text>
          <Text style={[styles.metricChange, { color: COLORS.success }]}>
            +12.3%
          </Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Engagement Rate</Text>
          <Text style={styles.metricValue}>4.8%</Text>
          <Text style={[styles.metricChange, { color: COLORS.success }]}>
            +2.1%
          </Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>Avg. Watch Time</Text>
          <Text style={styles.metricValue}>2:45</Text>
          <Text style={[styles.metricChange, { color: COLORS.success }]}>
            +0:30
          </Text>
        </View>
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
    </LinearGradient>
  );

  const renderDemographics = () => (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>Age Demographics</Text>
      <PieChart
        data={demographicsData}
        width={width - SPACING.lg * 2}
        height={200}
        chartConfig={chartConfig}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
    </View>
  );

  const renderGender = () => (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>Gender Distribution</Text>
      <PieChart
        data={genderData}
        width={width - SPACING.lg * 2}
        height={200}
        chartConfig={chartConfig}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
    </View>
  );

  const renderLocations = () => (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>Top Locations</Text>
      <BarChart
        data={locationsData}
        width={width - SPACING.lg * 2}
        height={220}
        chartConfig={chartConfig}
        style={styles.chart}
        yAxisLabel=""
        yAxisSuffix="%"
        showValuesOnTopOfBars
      />
    </View>
  );

  const renderActiveHours = () => (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>Peak Active Hours</Text>
      <View style={styles.hoursGrid}>
        {['12am', '3am', '6am', '9am', '12pm', '3pm', '6pm', '9pm'].map((hour, index) => (
          <View key={hour} style={styles.hourItem}>
            <View style={styles.hourBar}>
              <View
                style={[
                  styles.hourFill,
                  { height: `${[20, 10, 5, 30, 60, 80, 100, 70][index]}%` },
                ]}
              />
            </View>
            <Text style={styles.hourLabel}>{hour}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderInterests = () => (
    <View style={styles.interestsCard}>
      <Text style={styles.interestsTitle}>Top Interests</Text>
      <View style={styles.interestsList}>
        {['Gaming', 'Music', 'Sports', 'Fashion', 'Travel', 'Food'].map((interest, index) => (
          <View key={interest} style={styles.interestItem}>
            <Text style={styles.interestName}>{interest}</Text>
            <View style={styles.interestBar}>
              <View
                style={[
                  styles.interestFill,
                  { width: `${[90, 85, 75, 60, 55, 50][index]}%` },
                ]}
              />
            </View>
            <Text style={styles.interestPercentage}>{[90, 85, 75, 60, 55, 50][index]}%</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderDeviceBreakdown = () => (
    <View style={styles.deviceCard}>
      <Text style={styles.deviceTitle}>Device Breakdown</Text>
      <View style={styles.deviceList}>
        <View style={styles.deviceItem}>
          <Icon name="smartphone" size={24} color={COLORS.text} />
          <Text style={styles.deviceName}>Mobile</Text>
          <Text style={styles.devicePercentage}>65%</Text>
        </View>
        <View style={styles.deviceItem}>
          <Icon name="tablet" size={24} color={COLORS.text} />
          <Text style={styles.deviceName}>Tablet</Text>
          <Text style={styles.devicePercentage}>20%</Text>
        </View>
        <View style={styles.deviceItem}>
          <Icon name="monitor" size={24} color={COLORS.text} />
          <Text style={styles.deviceName}>Desktop</Text>
          <Text style={styles.devicePercentage}>15%</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {renderHeader()}
        {renderDemographics()}
        {renderGender()}
        {renderLocations()}
        {renderActiveHours()}
        {renderInterests()}
        {renderDeviceBreakdown()}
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
  keyMetrics: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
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
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 25,
    padding: 4,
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
  hoursGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
  },
  hourItem: {
    alignItems: 'center',
    width: 30,
  },
  hourBar: {
    width: 20,
    height: 150,
    backgroundColor: COLORS.border,
    borderRadius: 10,
    overflow: 'hidden',
  },
  hourFill: {
    width: '100%',
    backgroundColor: COLORS.primary,
    position: 'absolute',
    bottom: 0,
  },
  hourLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginTop: SPACING.xs,
  },
  interestsCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  interestsTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  interestsList: {
    gap: SPACING.sm,
  },
  interestItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  interestName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    width: 80,
  },
  interestBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    marginHorizontal: SPACING.sm,
  },
  interestFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  interestPercentage: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    width: 40,
    textAlign: 'right',
  },
  deviceCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  deviceTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  deviceList: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  deviceItem: {
    alignItems: 'center',
  },
  deviceName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
  },
  devicePercentage: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    marginTop: SPACING.xs,
  },
});

export default AudienceInsightsScreen;