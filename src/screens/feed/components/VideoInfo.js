import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const VideoInfo = ({ 
  video, 
  onUserPress,
  onSoundPress,
  onCaptionPress,
}) => {
  return (
    <View style={styles.container}>
      {/* User Info */}
      <TouchableOpacity style={styles.userContainer} onPress={onUserPress}>
        <Text style={styles.username}>@{video?.user?.username}</Text>
        {video?.user?.isVerified && (
          <Icon name="check-circle" size={16} color={COLORS.primary} />
        )}
      </TouchableOpacity>

      {/* Caption */}
      {video?.caption && (
        <TouchableOpacity onPress={onCaptionPress}>
          <Text style={styles.caption} numberOfLines={2}>
            {video.caption}
          </Text>
        </TouchableOpacity>
      )}

      {/* Music Info */}
      {video?.music && (
        <TouchableOpacity style={styles.musicContainer} onPress={onSoundPress}>
          <Icon name="music" size={16} color={COLORS.text} />
          <Text style={styles.musicText} numberOfLines={1}>
            {video.music.title} • {video.music.artist}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    left: SPACING.md,
    right: 100,
    gap: SPACING.sm,
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  username: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  caption: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    lineHeight: 18,
  },
  musicContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  musicText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
});

export default VideoInfo;