import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Switch,
  Alert,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { usePremium } from '../../context/PremiumContext';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';

const { width } = Dimensions.get('window');
const ITEM_SIZE = (width - SPACING.lg * 3) / 2;

const ContentManagerScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('videos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVideos, setSelectedVideos] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);

  // Mock data - replace with actual data
  const videos = [
    {
      id: '1',
      thumbnail: 'https://via.placeholder.com/300x400',
      title: 'Amazing sunset view',
      views: 12500,
      likes: 2345,
      comments: 123,
      date: '2024-03-15',
      duration: '0:45',
      status: 'published',
    },
    {
      id: '2',
      thumbnail: 'https://via.placeholder.com/300x400',
      title: 'Dance tutorial',
      views: 8900,
      likes: 1567,
      comments: 89,
      date: '2024-03-14',
      duration: '1:20',
      status: 'published',
    },
    {
      id: '3',
      thumbnail: 'https://via.placeholder.com/300x400',
      title: 'Cooking shorts',
      views: 3450,
      likes: 678,
      comments: 45,
      date: '2024-03-13',
      duration: '0:55',
      status: 'draft',
    },
    {
      id: '4',
      thumbnail: 'https://via.placeholder.com/300x400',
      title: 'Travel vlog',
      views: 23400,
      likes: 4567,
      comments: 234,
      date: '2024-03-12',
      duration: '1:15',
      status: 'published',
    },
  ];

  const schedules = [
    {
      id: '1',
      title: 'Weekly Q&A',
      date: '2024-03-20T15:00:00',
      type: 'live',
      thumbnail: 'https://via.placeholder.com/300x400',
    },
    {
      id: '2',
      title: 'Behind the scenes',
      date: '2024-03-22T10:00:00',
      type: 'premiere',
      thumbnail: 'https://via.placeholder.com/300x400',
    },
  ];

  const handleSelectVideo = (videoId) => {
    if (selectedVideos.includes(videoId)) {
      setSelectedVideos(prev => prev.filter(id => id !== videoId));
    } else {
      setSelectedVideos(prev => [...prev, videoId]);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleBulkAction = (action) => {
    Alert.alert(
      `Bulk ${action}`,
      `Are you sure you want to ${action.toLowerCase()} ${selectedVideos.length} videos?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action,
          onPress: () => {
            // Perform bulk action
            setSelectedVideos([]);
            setIsSelectMode(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Content Manager</Text>
        <TouchableOpacity
          style={styles.selectButton}
          onPress={() => setIsSelectMode(!isSelectMode)}
        >
          <Icon
            name={isSelectMode ? 'x' : 'check-square'}
            size={20}
            color={COLORS.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search content..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'videos' && styles.activeTab]}
          onPress={() => setActiveTab('videos')}
        >
          <Icon
            name="film"
            size={20}
            color={activeTab === 'videos' ? COLORS.primary : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'videos' && styles.activeTabText,
            ]}
          >
            Videos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'scheduled' && styles.activeTab]}
          onPress={() => setActiveTab('scheduled')}
        >
          <Icon
            name="calendar"
            size={20}
            color={activeTab === 'scheduled' ? COLORS.primary : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'scheduled' && styles.activeTabText,
            ]}
          >
            Scheduled
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'drafts' && styles.activeTab]}
          onPress={() => setActiveTab('drafts')}
        >
          <Icon
            name="edit-3"
            size={20}
            color={activeTab === 'drafts' ? COLORS.primary : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'drafts' && styles.activeTabText,
            ]}
          >
            Drafts
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bulk Actions Bar */}
      {isSelectMode && selectedVideos.length > 0 && (
        <View style={styles.bulkBar}>
          <Text style={styles.bulkText}>{selectedVideos.length} selected</Text>
          <View style={styles.bulkActions}>
            <TouchableOpacity
              style={styles.bulkAction}
              onPress={() => handleBulkAction('Publish')}
            >
              <Icon name="upload-cloud" size={20} color={COLORS.success} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bulkAction}
              onPress={() => handleBulkAction('Delete')}
            >
              <Icon name="trash-2" size={20} color={COLORS.error} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bulkAction}
              onPress={() => handleBulkAction('Archive')}
            >
              <Icon name="archive" size={20} color={COLORS.warning} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  const renderVideoItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.videoCard,
        isSelectMode && selectedVideos.includes(item.id) && styles.videoCardSelected,
      ]}
      onPress={() => isSelectMode ? handleSelectVideo(item.id) : null}
      onLongPress={() => {
        setIsSelectMode(true);
        handleSelectVideo(item.id);
      }}
    >
      <Image source={{ uri: item.thumbnail }} style={styles.videoThumbnail} />
      
      <View style={styles.videoDuration}>
        <Text style={styles.durationText}>{item.duration}</Text>
      </View>

      {item.status === 'draft' && (
        <View style={styles.draftBadge}>
          <Text style={styles.draftText}>Draft</Text>
        </View>
      )}

      {isSelectMode && selectedVideos.includes(item.id) && (
        <View style={styles.selectedOverlay}>
          <Icon name="check-circle" size={30} color={COLORS.primary} />
        </View>
      )}

      <View style={styles.videoInfo}>
        <Text style={styles.videoTitle} numberOfLines={2}>{item.title}</Text>
        
        <View style={styles.videoStats}>
          <View style={styles.stat}>
            <Icon name="eye" size={12} color={COLORS.textSecondary} />
            <Text style={styles.statText}>{item.views}</Text>
          </View>
          <View style={styles.stat}>
            <Icon name="heart" size={12} color={COLORS.textSecondary} />
            <Text style={styles.statText}>{item.likes}</Text>
          </View>
          <View style={styles.stat}>
            <Icon name="message-circle" size={12} color={COLORS.textSecondary} />
            <Text style={styles.statText}>{item.comments}</Text>
          </View>
        </View>

        <Text style={styles.videoDate}>{item.date}</Text>
      </View>

      {!isSelectMode && (
        <View style={styles.videoActions}>
          <TouchableOpacity style={styles.videoAction}>
            <Icon name="edit-2" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.videoAction}>
            <Icon name="bar-chart-2" size={16} color={COLORS.textSecondary} />
                   </TouchableOpacity>
          <TouchableOpacity style={styles.videoAction}>
            <Icon name="more-vertical" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderScheduleItem = ({ item }) => (
    <TouchableOpacity style={styles.scheduleCard}>
      <Image source={{ uri: item.thumbnail }} style={styles.scheduleThumbnail} />
      <View style={styles.scheduleInfo}>
        <Text style={styles.scheduleTitle}>{item.title}</Text>
        <View style={styles.scheduleMeta}>
          <View style={styles.scheduleType}>
            <Icon 
              name={item.type === 'live' ? 'video' : 'clock'} 
              size={14} 
              color={item.type === 'live' ? COLORS.error : COLORS.primary} 
            />
            <Text style={styles.scheduleTypeText}>
              {item.type === 'live' ? 'Live Stream' : 'Premiere'}
            </Text>
          </View>
          <Text style={styles.scheduleDate}>
            {new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString()}
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.scheduleMenu}>
        <Icon name="more-vertical" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="film" size={60} color={COLORS.textMuted} />
      <Text style={styles.emptyStateTitle}>No content yet</Text>
      <Text style={styles.emptyStateText}>
        Start creating and uploading videos to see them here
      </Text>
      <TouchableOpacity style={styles.uploadButton}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primary + 'cc']}
          style={styles.uploadButtonGradient}
        >
          <Icon name="upload-cloud" size={20} color={COLORS.text} />
          <Text style={styles.uploadButtonText}>Upload Video</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}
      
      {activeTab === 'videos' && (
        <FlatList
          data={videos.filter(v => v.status === 'published')}
          renderItem={renderVideoItem}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.videosList}
          columnWrapperStyle={styles.videoRow}
          ListEmptyComponent={renderEmptyState}
        />
      )}

      {activeTab === 'scheduled' && (
        <FlatList
          data={schedules}
          renderItem={renderScheduleItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.scheduleList}
        />
      )}

      {activeTab === 'drafts' && (
        <FlatList
          data={videos.filter(v => v.status === 'draft')}
          renderItem={renderVideoItem}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.videosList}
          columnWrapperStyle={styles.videoRow}
        />
      )}

      {!isSelectMode && (
        <TouchableOpacity style={styles.fab}>
          <LinearGradient
            colors={[COLORS.primary, COLORS.primary + 'cc']}
            style={styles.fabGradient}
          >
            <Icon name="plus" size={24} color={COLORS.text} />
          </LinearGradient>
        </TouchableOpacity>
      )}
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
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.md,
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
  selectButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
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
  tabs: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    gap: SPACING.xs,
  },
  activeTab: {
    backgroundColor: COLORS.primary + '20',
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  bulkBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bulkText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  bulkActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  bulkAction: {
    padding: SPACING.xs,
  },
  videosList: {
    padding: SPACING.lg,
  },
  videoRow: {
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  videoCard: {
    width: ITEM_SIZE,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  videoCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  videoThumbnail: {
    width: '100%',
    height: ITEM_SIZE * 1.3,
  },
  videoDuration: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
  },
  draftBadge: {
    position: 'absolute',
    top: SPACING.xs,
    left: SPACING.xs,
    backgroundColor: COLORS.warning,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  draftText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  selectedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoInfo: {
    padding: SPACING.sm,
  },
  videoTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  videoStats: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  statText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  videoDate: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  videoActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  videoAction: {
    padding: SPACING.xs,
  },
  scheduleList: {
    padding: SPACING.lg,
  },
  scheduleCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scheduleThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: SPACING.md,
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  scheduleMeta: {
    gap: SPACING.xs,
  },
  scheduleType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  scheduleTypeText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  scheduleDate: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  scheduleMenu: {
    padding: SPACING.xs,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyStateTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  emptyStateText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  uploadButton: {
    width: '80%',
  },
  uploadButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: 25,
    gap: SPACING.sm,
  },
  uploadButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    ...SHADOWS.medium,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ContentManagerScreen;