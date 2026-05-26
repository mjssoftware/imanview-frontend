import React, { useRef, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Dimensions,
  StatusBar,
  Text,
  Platform,
 useWindowDimensions,
RefreshControl,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import VideoItem from './VideoItem';
import { useVideo } from '../../context/VideoContext';
import { COLORS, FONTS } from '../../utils/theme';


const FeedScreen = ({ navigation }) => {
  const { 
    feedVideos,
    currentVideoIndex, 
    setCurrentVideoIndex,
     isLoading,
    hasMore,
   loadFeed,
  } = useVideo();
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();
 const isFocused = useIsFocused();
  const flatListRef = useRef(null);
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 80,
    minimumViewTime: 300,
  }).current;


 useEffect(() => {
  const unsubscribe = navigation.addListener('focus', () => {
    loadFeed(true); 
  });
  return unsubscribe;
}, [navigation]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index;
      setCurrentVideoIndex(index);
    }
  }).current;

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      loadFeed();
    }
  };

  const renderItem = useCallback(({ item, index }) => (
    <VideoItem
      video={item}
      isActive={index === currentVideoIndex && isFocused} 
    />
  ), [currentVideoIndex, isFocused]);

  const keyExtractor = useCallback((item) => item.id, []);

 const getItemLayout = useCallback((data, index) => ({
    length: windowHeight, 
    offset: windowHeight * index,
    index,
  }), [windowHeight]);

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>No Videos Yet</Text>
      <Text style={styles.emptyText}>
        Be the first to upload a video!
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footer}>
        <Text style={styles.footerText}>Loading more videos...</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      <FlatList
        ref={flatListRef}
        data={feedVideos}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={windowHeight}
        snapToAlignment="start"
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        getItemLayout={getItemLayout}
        removeClippedSubviews={true}
        maxToRenderPerBatch={3}
        windowSize={3}
        initialNumToRender={1}
        ListEmptyComponent={renderEmptyState}
        ListFooterComponent={renderFooter}
        refreshControl={
       <RefreshControl
       refreshing={isLoading && feedVideos.length === 0}
       onRefresh={() => loadFeed(true)}
       tintColor={COLORS.primary}
       colors={[COLORS.primary]} 
       />
       }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignSelf: 'center',
    width: Platform.OS === 'web' ? '80%' : '100%', 
    maxWidth: 800,
  },
 emptyState: {
  height: '100%', 
  justifyContent: 'center',
  alignItems: 'center',
  paddingHorizontal: 40,
},
  emptyTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
  },
  footer: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
});

export default FeedScreen;