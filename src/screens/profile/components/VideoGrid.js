import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const { width } = Dimensions.get('window');
const ITEM_SIZE = (width - SPACING.md * 4) / 3;

const VideoGrid = ({ videos, userId, isLiked, isSaved }) => {
  const renderVideoItem = ({ item }) => (
    <TouchableOpacity style={styles.videoItem}>
      <Image 
        source={{ uri: item.thumbnail || 'https://via.placeholder.com/150' }}
        style={styles.thumbnail}
      />
      
      {/* Video Duration */}
      {item.duration && (
        <View style={styles.duration}>
          <Text style={styles.durationText}>{item.duration}</Text>
        </View>
      )}

      {/* Video Stats */}
      <View style={styles.videoStats}>
        <View style={styles.stat}>
          <Icon name="play" size={12} color={COLORS.text} />
          <Text style={styles.statText}>{item.views || 0}</Text>
        </View>
        {isLiked && (
          <View style={styles.stat}>
            <Icon name="heart" size={12} color={COLORS.secondary} />
            <Text style={styles.statText}>{item.likes || 0}</Text>
          </View>
        )}
      </View>

      {/* Selection Indicator for Saved/Liked */}
      {(isLiked || isSaved) && (
        <View style={styles.selectionIndicator}>
          <Icon 
            name={isLiked ? 'heart' : 'bookmark'} 
            size={16} 
            color={isLiked ? COLORS.secondary : COLORS.primary} 
          />
        </View>
      )}
    </TouchableOpacity>
  );

  const renderSectionHeader = () => {
    if (!videos || videos.length === 0) return null;

    return (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {isLiked ? 'Liked Videos' : isSaved ? 'Saved Videos' : 'All Videos'}
        </Text>
        <Text style={styles.sectionCount}>{videos.length} videos</Text>
      </View>
    );
  };

  return (
    <FlatList
      data={videos}
      renderItem={renderVideoItem}
      keyExtractor={item => item.id}
      numColumns={3}
      columnWrapperStyle={styles.row}
      ListHeaderComponent={renderSectionHeader}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.grid}
    />
  );
};

const styles = StyleSheet.create({
  grid: {
    padding: SPACING.md,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  videoItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE * 1.5,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  duration: {
    position: 'absolute',
    bottom: SPACING.xs,
    right: SPACING.xs,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
  },
  videoStats: {
    position: 'absolute',
    top: SPACING.xs,
    left: SPACING.xs,
    right: SPACING.xs,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  statText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
  },
  selectionIndicator: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.xs,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  sectionCount: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
});

export default VideoGrid;