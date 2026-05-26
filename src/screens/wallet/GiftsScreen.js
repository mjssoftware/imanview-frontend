import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  ActivityIndicator,
  ScrollView,s
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useWallet } from '../../context/WalletContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const { width } = Dimensions.get('window');
const GIFT_SIZE = (width - SPACING.lg * 4) / 3;

const GiftsScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const { gifts, loadGifts, isLoading, balance } = useWallet();

  useEffect(() => {
    loadGifts();
  }, []);

  const categories = [
    { id: 'all', name: 'All', icon: 'gift' },
    { id: 'trending', name: 'Trending', icon: 'trending-up' },
    { id: 'premium', name: 'Premium', icon: 'star' },
    { id: 'limited', name: 'Limited', icon: 'clock' },
  ];

  const filteredGifts = React.useMemo(() => {
  return gifts.filter(gift => {
    const matchesSearch = gift.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || gift.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
}, [gifts, searchQuery, selectedCategory]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadGifts();
    setRefreshing(false);
  };

  const renderGiftItem = ({ item }) => (
    <TouchableOpacity
      style={styles.giftCard}
      onPress={() => navigation.navigate('GiftSend', { gift: item })}
    >
      <View style={styles.giftImageContainer}>
        <Image source={{ uri: item.imageUrl }} style={styles.giftImage} />
        {item.animation && (
          <View style={styles.animatedBadge}>
            <Icon name="zap" size={12} color={COLORS.text} />
          </View>
        )}
        {item.isLimited && (
          <View style={styles.limitedBadge}>
            <Text style={styles.limitedText}>Limited</Text>
          </View>
        )}
      </View>

      <Text style={styles.giftName}>{item.name}</Text>
      <Text style={styles.giftPrice}>{item.price} ETB</Text>

      {item.category === 'trending' && (
        <View style={styles.trendingBadge}>
          <Icon name="trending-up" size={12} color={COLORS.text} />
          <Text style={styles.trendingText}>Trending</Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.sendButton}
        onPress={() => navigation.navigate('GiftSend', { gift: item })}
      >
        <Text style={styles.sendButtonText}>Send</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View>
      {/* Header */}
     <View style={styles.header}>
  <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
    <Icon name="arrow-left" size={24} color={COLORS.text} />
  </TouchableOpacity>

     <Text style={styles.headerTitle}>Gift Store</Text>
        <TouchableOpacity 
        style={styles.balanceContainer} 
        onPress={() => navigation.navigate('Wallet')}
         >
      <Icon name="database" size={16} color={COLORS.primary} />
      <Text style={styles.balanceText}> {balance || 0}</Text> 
      </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search gifts..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Icon name="x" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(category => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryChip,
              selectedCategory === category.id && styles.categoryChipSelected,
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Icon
              name={category.icon}
              size={16}
              color={selectedCategory === category.id ? COLORS.text : COLORS.textSecondary}
            />
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category.id && styles.categoryTextSelected,
              ]}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Icon name="gift" size={60} color={COLORS.textMuted} />
      <Text style={styles.emptyTitle}>No Gifts Found</Text>
      <Text style={styles.emptyText}>
        Try searching with different keywords or check back later for new gifts
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}

      <FlatList
        data={filteredGifts}
        renderItem={renderGiftItem}
        keyExtractor={item => item.id}
        numColumns={3}
        columnWrapperStyle={styles.giftRow}
        contentContainerStyle={styles.giftGrid}
        showsVerticalScrollIndicator={false}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        ListFooterComponent={
          isLoading ? (
            <View style={styles.loadingFooter}>
              <ActivityIndicator size="large" color={COLORS.primary} />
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
  balanceContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: 'rgba(255, 193, 7, 0.1)',
  paddingHorizontal: 10,
  paddingVertical: 5,
  borderRadius: 15,
  borderWidth: 1,
  borderColor: COLORS.primary,
},
balanceText: {
  color: COLORS.text,
  fontSize: 14,
  fontWeight: 'bold',
  marginLeft: 4,
},
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    margin: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    paddingVertical: SPACING.sm,
    marginLeft: SPACING.sm,
  },
  categoriesContainer: {
    maxHeight: 60,
    marginBottom: SPACING.md,
  },
  categoriesContent: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.xs,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  categoryTextSelected: {
    color: COLORS.text,
  },
  giftGrid: {
    padding: SPACING.md,
  },
  giftRow: {
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  giftCard: {
    width: GIFT_SIZE,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  giftImageContainer: {
    position: 'relative',
    marginBottom: SPACING.xs,
  },
  giftImage: {
    width: GIFT_SIZE - 20,
    height: GIFT_SIZE - 20,
    borderRadius: (GIFT_SIZE - 20) / 2,
  },
  animatedBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  limitedBadge: {
    position: 'absolute',
    bottom: -5,
    left: -5,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 8,
  },
  limitedText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  giftName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  giftPrice: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
    marginBottom: SPACING.sm,
  },
  trendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    gap: 2,
  },
  trendingText: {
    color: COLORS.success,
    fontSize: FONTS.sizes.xs,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
  },
  sendButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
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
  },
  loadingFooter: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
});

export default GiftsScreen;