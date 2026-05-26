import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Switch,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useVideo } from '../../context/VideoContext';
import { videoAPI } from '../../api/video';
import ThumbnailSelector from './components/ThumbnailSelector';
import MusicSelector from './components/MusicSelector';
import PrivacySelector from './components/PrivacySelector';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const VideoDetailsScreen = ({ navigation, route }) => {
  const { videoUri, trimStart, trimEnd, duration } = route.params;
  
  const [formData, setFormData] = useState({
    caption: '',
    music: null,
    location: '',
    allowComments: true,
    allowDuet: true,
    allowStitch: true,
    visibility: 'public',
    aiGenerated: false,
    originalAudio: true,
  });

  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnails, setThumbnails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showMusicSelector, setShowMusicSelector] = useState(false);
  const [showPrivacySelector, setShowPrivacySelector] = useState(false);

  const { uploadVideo } = useVideo();

  useEffect(() => {
    generateThumbnails();
    // checkPermissions();
  }, []);

  const generateThumbnails = async () => {
    const thumbs = await videoAPI.generateMultipleThumbnails(videoUri, duration);
    setThumbnails(thumbs);
    if (thumbs.length > 0) {
      setThumbnail(thumbs[Math.floor(thumbs.length / 2)].uri);
    }
  };

 const handleUpload = async () => {
  setIsLoading(true);

  try {
   
    const finalDuration = (trimEnd - trimStart) || 0;

    const videoData = {
      ...formData,
      title: formData.title || 'Untitled', 
      caption: formData.caption || '',
      thumbnail: thumbnail || null, 
      duration: finalDuration, 
      originalDuration: duration,
      trimStart: trimStart || 0,
      trimEnd: trimEnd || duration,
    };

    const result = await uploadVideo(videoUri, videoData); 

    if (result.success) {    
      navigation.replace('UploadProgress', { 
        uploadId: result.uploadId,
        videoData 
      });
    } else {
      Alert.alert('Upload Failed', result.error);
      setIsLoading(false);
    }
  } catch (error) {
    console.error("Handle Upload Error:", error);
    setIsLoading(false);
    Alert.alert('Error', 'Something Want Wrong!');
  }
};

  const handleSaveDraft = () => {
    // Save draft logic
    Alert.alert('Success', 'Video saved as draft');
    navigation.popToTop();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post Video</Text>
        <TouchableOpacity
          style={[styles.uploadButton, isLoading && styles.uploadButtonDisabled]}
          onPress={handleUpload}
          disabled={isLoading}
        >
          <Text style={styles.uploadButtonText}>
            {isLoading ? 'Uploading...' : 'Post'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Thumbnail Selection */}
        <ThumbnailSelector
          thumbnails={thumbnails}
          selectedThumbnail={thumbnail}
          onSelect={setThumbnail}
        />

        {/* Caption Input */}
        <View style={styles.captionContainer}>
          <TextInput
            style={styles.captionInput}
            placeholder="Write a caption..."
            placeholderTextColor={COLORS.textMuted}
            value={formData.caption}
            onChangeText={(text) => setFormData({ ...formData, caption: text })}
            multiline
            maxLength={150}
          />
          <Text style={styles.charCount}>
            {formData.caption.length}/150
          </Text>
        </View>

        {/* Music Selection */}
        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => setShowMusicSelector(true)}
        >
          <View style={styles.optionLeft}>
            <View style={[styles.optionIcon, { backgroundColor: COLORS.primary }]}>
              <Icon name="music" size={20} color={COLORS.text} />
            </View>
            <View>
              <Text style={styles.optionTitle}>Add Music</Text>
              <Text style={styles.optionSubtitle}>
                {formData.music ? formData.music.name : 'Select background music'}
              </Text>
            </View>
          </View>
          <Icon name="chevron-right" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>

        {/* Original Audio Toggle */}
        <View style={styles.optionRow}>
          <View style={styles.optionLeft}>
            <View style={[styles.optionIcon, { backgroundColor: COLORS.secondary }]}>
              <Icon name="mic" size={20} color={COLORS.text} />
            </View>
            <View>
              <Text style={styles.optionTitle}>Keep Original Audio</Text>
              <Text style={styles.optionSubtitle}>
                Use the video's original sound
              </Text>
            </View>
          </View>
          <Switch
            value={formData.originalAudio}
            onValueChange={(value) => setFormData({ ...formData, originalAudio: value })}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.text}
          />
        </View>

        {/* Location */}
        <TouchableOpacity style={styles.optionRow}>
          <View style={styles.optionLeft}>
            <View style={[styles.optionIcon, { backgroundColor: COLORS.success }]}>
              <Icon name="map-pin" size={20} color={COLORS.text} />
            </View>
            <View>
              <Text style={styles.optionTitle}>Add Location</Text>
              <Text style={styles.optionSubtitle}>
                {formData.location || 'Where was this video taken?'}
              </Text>
            </View>
          </View>
          <Icon name="chevron-right" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>

        {/* AI Generated Tag */}
        <View style={styles.optionRow}>
          <View style={styles.optionLeft}>
            <View style={[styles.optionIcon, { backgroundColor: COLORS.info }]}>
              <Icon name="cpu" size={20} color={COLORS.text} />
            </View>
            <View>
              <Text style={styles.optionTitle}>AI Generated Content</Text>
              <Text style={styles.optionSubtitle}>
                Tag if this content was created with AI
              </Text>
            </View>
          </View>
          <Switch
            value={formData.aiGenerated}
            onValueChange={(value) => setFormData({ ...formData, aiGenerated: value })}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.text}
          />
        </View>

        {/* Privacy Settings */}
        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => setShowPrivacySelector(true)}
        >
          <View style={styles.optionLeft}>
            <View style={[styles.optionIcon, { backgroundColor: COLORS.warning }]}>
              <Icon name="lock" size={20} color={COLORS.text} />
            </View>
            <View>
              <Text style={styles.optionTitle}>Privacy</Text>
              <Text style={styles.optionSubtitle}>
                {formData.visibility === 'public' ? 'Public' : 'Private'}
              </Text>
            </View>
          </View>
          <Icon name="chevron-right" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>

        {/* Advanced Settings */}
        <TouchableOpacity
          style={styles.advancedButton}
          onPress={() => navigation.navigate('AdvancedVideoSettings', { formData })}
        >
          <Text style={styles.advancedButtonText}>Advanced Settings</Text>
          <Icon name="settings" size={20} color={COLORS.text} />
        </TouchableOpacity>

        {/* Save Draft */}
        <TouchableOpacity style={styles.draftButton} onPress={handleSaveDraft}>
          <Icon name="save" size={20} color={COLORS.textSecondary} />
          <Text style={styles.draftButtonText}>Save as Draft</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modals */}
      {showMusicSelector && (
        <MusicSelector
          visible={showMusicSelector}
          onClose={() => setShowMusicSelector(false)}
          onSelect={(music) => {
            setFormData({ ...formData, music });
            setShowMusicSelector(false);
          }}
        />
      )}

      {showPrivacySelector && (
        <PrivacySelector
          visible={showPrivacySelector}
          currentValue={formData.visibility}
          onClose={() => setShowPrivacySelector(false)}
          onSelect={(value) => {
            setFormData({ ...formData, visibility: value });
            setShowPrivacySelector(false);
          }}
        />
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
  uploadButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  uploadButtonDisabled: {
    opacity: 0.5,
  },
  uploadButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  captionContainer: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  captionInput: {
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  optionTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    marginBottom: SPACING.xs,
  },
  optionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  advancedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  advancedButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  draftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  draftButtonText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
});

export default VideoDetailsScreen;