import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const ThumbnailSelector = ({ thumbnails, selectedThumbnail, onSelect }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cover Thumbnail</Text>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        {thumbnails.map((thumb, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.thumbnailItem,
              selectedThumbnail === thumb.uri && styles.thumbnailItemSelected,
            ]}
            onPress={() => onSelect(thumb.uri)}
          >
            <Image source={{ uri: thumb.uri }} style={styles.thumbnail} />
            <View style={styles.thumbnailOverlay}>
              <Text style={styles.thumbnailTime}>
                {Math.floor(thumb.time / 60)}:
                {(thumb.time % 60).toString().padStart(2, '0')}
              </Text>
            </View>
            {selectedThumbnail === thumb.uri && (
              <View style={styles.selectedIndicator}>
                <Icon name="check" size={16} color={COLORS.text} />
              </View>
            )}
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.customButton}>
          <View style={styles.customIcon}>
            <Icon name="upload" size={24} color={COLORS.primary} />
          </View>
          <Text style={styles.customText}>Upload Custom</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  scrollView: {
    flexDirection: 'row',
  },
  thumbnailItem: {
    width: 120,
    height: 160,
    marginRight: SPACING.sm,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbnailItemSelected: {
    borderColor: COLORS.primary,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  thumbnailOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
  },
  thumbnailTime: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
  },
  selectedIndicator: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customButton: {
    width: 120,
    height: 160,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  customIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  customText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
});

export default ThumbnailSelector;