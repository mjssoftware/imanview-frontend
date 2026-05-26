import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useWallet } from '../../context/WalletContext';
import TransactionItem from './components/TransactionItem';
import { COLORS, FONTS, SPACING } from '../../utils/theme';
import { format, subDays, isToday, isYesterday, isThisWeek, isThisMonth } from 'date-fns';

const TransactionsScreen = ({ navigation, route }) => {
  const { filter: initialFilter } = route.params || {};
  const [selectedFilter, setSelectedFilter] = useState(initialFilter || 'all');
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState('all'); // all, today, week, month

  const { 
    transactions, 
    loadTransactions, 
    hasMoreTransactions, 
    isLoading 
  } = useWallet();

  useEffect(() => {
    loadTransactions(true);
  }, []);

  const filters = [
    { id: 'all', label: 'All', icon: 'list' },
    { id: 'deposit', label: 'Deposits', icon: 'arrow-down' },
    { id: 'withdrawal', label: 'Withdrawals', icon: 'arrow-up' },
    { id: 'gift_sent', label: 'Gifts Sent', icon: 'gift' },
    { id: 'gift_received', label: 'Gifts Received', icon: 'gift' },
    { id: 'subscription', label: 'Subscriptions', icon: 'star' },
  ];

  const dateRanges = [
    { id: 'all', label: 'All Time' },
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
  ];

  const filterTransactions = () => {
    let filtered = transactions;

    // Apply type filter
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(t => t.type === selectedFilter);
    }

    // Apply date range filter
    const now = new Date();
    switch (dateRange) {
      case 'today':
        filtered = filtered.filter(t => isToday(new Date(t.createdAt)));
        break;
      case 'week':
        filtered = filtered.filter(t => {
          const date = new Date(t.createdAt);
          return date >= subDays(now, 7);
        });
        break;
      case 'month':
        filtered = filtered.filter(t => {
          const date = new Date(t.createdAt);
          return date >= subDays(now, 30);
        });
        break;
    }

    return filtered;
  };

  const calculateTotals = () => {
    const filtered = filterTransactions();
    return {
      total: filtered.reduce((sum, t) => sum + t.amount, 0),
      deposits: filtered.filter(t => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0),
      withdrawals: filtered.filter(t => t.type === 'withdrawal').reduce((sum, t) => sum + t.amount, 0),
      gifts: filtered.filter(t => t.type === 'gift_sent').reduce((sum, t) => sum + t.amount, 0),
      received: filtered.filter(t => t.type === 'gift_received').reduce((sum, t) => sum + t.amount, 0),
    };
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTransactions(true);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMoreTransactions) {
      loadTransactions();
    }
  };

  const renderHeader = () => {
    const totals = calculateTotals();

    return (
      <View>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transactions</Text>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilter(!showFilter)}
          >
            <Icon name="filter" size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total</Text>
              <Text style={styles.summaryValue}>${totals.total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Deposits</Text>
              <Text style={[styles.summaryValue, { color: COLORS.success }]}>
                +${totals.deposits.toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Withdrawals</Text>
              <Text style={[styles.summaryValue, { color: COLORS.error }]}>
                -${totals.withdrawals.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Date Range Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.dateRangeContainer}
          contentContainerStyle={styles.dateRangeContent}
        >
          {dateRanges.map(range => (
            <TouchableOpacity
              key={range.id}
              style={[
                styles.dateRangeChip,
                dateRange === range.id && styles.dateRangeChipSelected,
              ]}
              onPress={() => setDateRange(range.id)}
            >
              <Text
                style={[
                  styles.dateRangeText,
                  dateRange === range.id && styles.dateRangeTextSelected,
                ]}
              >
                {range.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Type Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersContainer}
          contentContainerStyle={styles.filtersContent}
        >
          {filters.map(filter => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterChip,
                selectedFilter === filter.id && styles.filterChipSelected,
              ]}
              onPress={() => setSelectedFilter(filter.id)}
            >
              <Icon
                name={filter.icon}
                size={16}
                color={selectedFilter === filter.id ? COLORS.text : COLORS.textSecondary}
              />
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === filter.id && styles.filterTextSelected,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Icon name="credit-card" size={60} color={COLORS.textMuted} />
      <Text style={styles.emptyTitle}>No Transactions</Text>
      <Text style={styles.emptyText}>
        {selectedFilter !== 'all' 
          ? `No ${filters.find(f => f.id === selectedFilter)?.label.toLowerCase()} found`
          : 'Your transactions will appear here'}
      </Text>
      {selectedFilter !== 'all' && (
        <TouchableOpacity
          style={styles.clearFilterButton}
          onPress={() => setSelectedFilter('all')}
        >
          <Text style={styles.clearFilterText}>Clear Filter</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={COLORS.primary} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={filterTransactions()}
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            onPress={() => navigation.navigate('TransactionDetail', { transaction: item })}
          />
        )}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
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
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    margin: SPACING.md,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  dateRangeContainer: {
    maxHeight: 50,
    marginBottom: SPACING.sm,
  },
  dateRangeContent: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  dateRangeChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateRangeChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dateRangeText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  dateRangeTextSelected: {
    color: COLORS.text,
  },
  filtersContainer: {
    maxHeight: 50,
    marginBottom: SPACING.md,
  },
  filtersContent: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.xs,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  filterTextSelected: {
    color: COLORS.text,
  },
  list: {
    paddingBottom: SPACING.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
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
    marginBottom: SPACING.lg,
  },
  clearFilterButton: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clearFilterText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
  },
  footer: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
});

export default TransactionsScreen;