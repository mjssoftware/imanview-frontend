import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import VideoGrid from './VideoGrid';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const ProfileTabs = ({ userId, videos, likedVideos, savedVideos }) => {
  const [activeTab, setActiveTab] = useState('videos');
  const scrollX = useRef(new Animated.Value(0)).current;
  const tabBarRef = useRef(null);

  const tabs = [
    { key: 'videos', label: 'Videos', icon: 'video', count: videos?.length },
    { key: 'liked', label: 'Liked', icon: 'heart', count: likedVideos?.length },
    { key: 'saved', label: 'Saved', icon: 'bookmark', count: savedVideos?.length },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'videos':
        return <VideoGrid videos={videos} userId={userId} />;
      case 'liked':
        return <VideoGrid videos={likedVideos} userId={userId} isLiked />;
      case 'saved':
        return <VideoGrid videos={savedVideos} userId={userId} isSaved />;
      default:
        return null;
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <Icon 
          name={
            activeTab === 'videos' ? 'video-off' :
            activeTab === 'liked' ? 'heart-off' : 'bookmark-off'
          } 
          size={50} 
          color={COLORS.textMuted} 
        />
      </View>
      <Text style={styles.emptyTitle}>
        No {activeTab} yet
      </Text>
      <Text style={styles.emptyText}>
        {activeTab === 'videos' ? 'Upload your first video to get started' :
         activeTab === 'liked' ? 'Videos you like will appear here' :
         'Videos you save will appear here'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && styles.activeTab,
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Icon 
              name={tab.icon} 
              size={20} 
              color={activeTab === tab.key ? COLORS.primary : COLORS.textMuted} 
            />
            <Text 
              style={[
                styles.tabLabel,
                activeTab === tab.key && styles.activeTabLabel,
              ]}
            >
              {tab.label}
            </Text>
            {tab.count > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>
                  {tab.count > 99 ? '99+' : tab.count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Indicator */}
      <Animated.View style={[styles.tabIndicator, {
        transform: [{
          translateX: scrollX.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 100],
          }),
        }],
      }]} />

      {/* Content */}
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {renderContent()}
        {(activeTab === 'videos' && (!videos || videos.length === 0)) ||
         (activeTab === 'liked' && (!likedVideos || likedVideos.length === 0)) ||
         (activeTab === 'saved' && (!savedVideos || savedVideos.length === 0))
          ? renderEmptyState()
          : null}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.md,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
    position: 'relative',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabLabel: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  activeTabLabel: {
    color: COLORS.primary,
  },
  tabBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
    marginLeft: SPACING.xs,
  },
  tabBadgeText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    width: '33.33%',
    height: 2,
    backgroundColor: COLORS.primary,
  },
  content: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default ProfileTabs;