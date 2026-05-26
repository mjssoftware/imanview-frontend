import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  Alert,
 Platform,
} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as VideoThumbnails from 'expo-video-thumbnails';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width / 3 - 2;

const GalleryScreen = ({ navigation }) => {
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [hasPermission, setHasPermission] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [endCursor, setEndCursor] = useState(null);

  useEffect(() => {
   if (Platform.OS === 'web') {
      pickVideoFromPC();
    } else {
      getPermission();
    }
  }, []);

const pickVideoFromPC = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      navigation.navigate('VideoDetails', { 
        videoUri: result.assets[0].uri,
        source: 'picker' 
      });
    } else {
      navigation.goBack();
    }
  };

  const getPermission = async () => {
   // const { status } = await MediaLibrary.requestPermissionsAsync();
      const status = 'granted';
   setHasPermission(status === 'granted');
 if (status === 'granted') {

      loadVideos();
    }
  };

  const loadVideos = async () => {
    try {
      setIsLoading(true);
      const media = await MediaLibrary.getAssetsAsync({
        mediaType: 'video',
        first: 50,
        after: endCursor,
        sortBy: ['creationTime'],
      });

      const videosWithThumbnails = await Promise.all(
        media.assets.map(async (asset) => {
          try {
            const { uri } = await VideoThumbnails.getThumbnailAsync(asset.uri, {
              time: 1000,
            });
            return {
              ...asset,
              thumbnail: uri,
            };
          } catch (error) {
            return {
              ...asset,
              thumbnail: null,
            };
          }
        })
      );

      setVideos(prev => [...prev, ...videosWithThumbnails]);
      setHasNextPage(media.hasNextPage);
      setEndCursor(media.endCursor);
    } catch (error) {
      console.log('Error loading videos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectVideo = (video) => {
    setSelectedVideo(video);
  };

  const handleNext = () => {
    if (selectedVideo) {
      navigation.navigate('VideoEditor', { 
        videoUri: selectedVideo.uri,
        videoAsset: selectedVideo,
        source: 'gallery'
      });
    }
  };

  const renderVideoItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.videoItem,
        selectedVideo?.id === item.id && styles.videoItemSelected,
      ]}
      onPress={() => handleSelectVideo(item)}
    >
      {item.thumbnail ? (
        <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
      ) : (
        <View style={styles.noThumbnail}>
          <Icon name="video" size={30} color={COLORS.textMuted} />
        </View>
      )}
      
      <View style={styles.videoInfo}>
        <Text style={styles.duration}>
          {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
        </Text>
      </View>

      {selectedVideo?.id === item.id && (
        <View style={styles.selectedOverlay}>
          <Icon name="check-circle" size={30} color={COLORS.primary} />
        </View>
      )}
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Icon name="arrow-left" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Select Video</Text>
      <TouchableOpacity
        style={[styles.nextButton, !selectedVideo && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={!selectedVideo}
      >
        <Text style={[styles.nextButtonText, !selectedVideo && styles.nextButtonTextDisabled]}>
          Next
        </Text>
      </TouchableOpacity>
    </View>
  );


  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <View style={styles.permissionContainer}>
          <Icon name="alert-circle" size={60} color={COLORS.error} />
          <Text style={styles.permissionTitle}>Permission Required</Text>
          <Text style={styles.permissionText}>
            ImanView needs access to your media library to select videos.
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={getPermission}
          >
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}

      <FlatList
        data={videos}
        renderItem={renderVideoItem}
        keyExtractor={item => item.id}
        numColumns={3}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        onEndReached={() => {
          if (hasNextPage && !isLoading) {
            loadVideos();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isLoading ? (
            <View style={styles.footer}>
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
  nextButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  nextButtonTextDisabled: {
    color: COLORS.textMuted,
  },
  row: {
    justifyContent: 'flex-start',
  },
  videoItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE * 1.5,
    margin: 1,
    position: 'relative',
  },
  videoItemSelected: {
    opacity: 0.7,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  noThumbnail: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoInfo: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  duration: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
  },
  selectedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  permissionTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  permissionText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  permissionButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 25,
  },
  permissionButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  footer: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
});

export default GalleryScreen;