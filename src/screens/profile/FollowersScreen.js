import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../../context/UserContext';
import UserListItem from './components/UserListItem';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const FollowersScreen = ({ navigation, route }) => {
  const { userId, username } = route.params;
  const [refreshing, setRefreshing] = useState(false);
  
  const { 
    followers, 
    loadFollowers, 
    hasMoreFollowers, 
    isLoading 
  } = useUser();

  useEffect(() => {
    loadFollowers(userId, true);
  }, [userId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadFollowers(userId, true);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMoreFollowers) {
      loadFollowers(userId);
    }
  };

  const renderItem = ({ item }) => (
    <UserListItem
      user={item}
      onPress={() => navigation.push('Profile', { userId: item.id })}
    />
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Followers</Text>
        <View style={{ width: 40 }} />
      </View>
      
      <Text style={styles.username}>@{username}</Text>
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

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Icon name="users" size={50} color={COLORS.textMuted} />
      <Text style={styles.emptyTitle}>No Followers Yet</Text>
      <Text style={styles.emptyText}>
        When someone follows this account, they'll appear here
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}

      <FlatList
        data={followers}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={handleRefresh}
        refreshing={refreshing}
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
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.md,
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
  username: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  list: {
    padding: SPACING.md,
    flexGrow: 1,
  },
  footer: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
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
  },
});

export default FollowersScreen;