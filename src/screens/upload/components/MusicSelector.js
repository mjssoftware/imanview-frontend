import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  Image,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const MusicSelector = ({ visible, onClose, onSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMusic, setSelectedMusic] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Mock music data - replace with actual API call
  const musicList = [
    {
      id: '1',
      title: 'Summer Vibes',
      artist: 'DJ Cool',
      duration: '2:30',
      cover: 'https://via.placeholder.com/50',
      popular: true,
    },
    {
      id: '2',
      title: 'Night Drive',
      artist: 'Electric Dreams',
      duration: '3:15',
      cover: 'https://via.placeholder.com/50',
      popular: true,
    },
    {
      id: '3',
      title: 'Morning Coffee',
      artist: 'Chill Beats',
      duration: '2:45',
      cover: 'https://via.placeholder.com/50',
      popular: false,
    },
    {
      id: '4',
      title: 'Workout Mix',
      artist: 'Fitness Beats',
      duration: '4:00',
      cover: 'https://via.placeholder.com/50',
      popular: true,
    },
  ];

  const filteredMusic = musicList.filter(music =>
    music.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    music.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (music) => {
    setSelectedMusic(music);
  };

  const handleConfirm = () => {
    if (selectedMusic) {
      onSelect(selectedMusic);
    }
  };

  const renderMusicItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.musicItem,
        selectedMusic?.id === item.id && styles.musicItemSelected,
      ]}
      onPress={() => handleSelect(item)}
    >
      <Image source={{ uri: item.cover }} style={styles.musicCover} />
      
      <View style={styles.musicInfo}>
        <Text style={styles.musicTitle}>{item.title}</Text>
        <Text style={styles.musicArtist}>{item.artist}</Text>
        <View style={styles.musicMeta}>
          <Text style={styles.musicDuration}>{item.duration}</Text>
          {item.popular && (
            <View style={styles.popularBadge}>
              <Icon name="trending-up" size={12} color={COLORS.text} />
              <Text style={styles.popularText}>Popular</Text>
            </View>
          )}
        </View>
      </View>

      {selectedMusic?.id === item.id && (
        <Icon name="check-circle" size={24} color={COLORS.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Select Music</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="x" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={styles.searchContainer}>
            <Icon name="search" size={20} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search songs, artists..."
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Music List */}
          <FlatList
            data={filteredMusic}
            renderItem={renderMusicItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Icon name="music" size={50} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>No Music Found</Text>
                <Text style={styles.emptyText}>
                  Try searching with different keywords
                </Text>
              </View>
            }
          />

          {/* Confirm Button */}
          <TouchableOpacity
            style={[
              styles.confirmButton,
              !selectedMusic && styles.confirmButtonDisabled,
            ]}
            onPress={handleConfirm}
            disabled={!selectedMusic}
          >
            <Text style={styles.confirmButtonText}>
              {selectedMusic ? 'Add Music' : 'Select a Song'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    margin: SPACING.lg,
    paddingHorizontal: SPACING.md,
    borderRadius: 12,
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
  list: {
    paddingHorizontal: SPACING.lg,
  },
  musicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  musicItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceLight,
  },
  musicCover: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: SPACING.md,
  },
  musicInfo: {
    flex: 1,
  },
  musicTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  musicArtist: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  musicMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  musicDuration: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 2,
  },
  popularText: {
    color: COLORS.success,
    fontSize: FONTS.sizes.xs,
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
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    margin: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default MusicSelector;