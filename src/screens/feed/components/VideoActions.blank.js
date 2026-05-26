import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Modal,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useVideo } from '../../../context/VideoContext'; 
import { useWallet } from '../../../context/WalletContext';
import GiftItem from '../../wallet/components/GiftItem';
import GiftAnimation from '../../wallet/components/GiftAnimation';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const VideoActions = ({ 
  videoId,
  creatorId,
  stats,
  onLike,
  onComment,
  onShare,
  onBookmark,
  onProfile,
}) => {
  const { likeVideo, unlikeVideo } = useVideo();
  const [liked, setLiked] = useState(stats?.isLiked || false);
  const [bookmarked, setBookmarked] = useState(stats?.isBookmarked || false);
  const [likeCount, setLikeCount] = useState(stats?.likes || 0);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [selectedGift, setSelectedGift] = useState(null);
  const [showGiftAnimation, setShowGiftAnimation] = useState(false);
  const [sendingGift, setSendingGift] = useState(false);

  const { gifts, sendGift, balance } = useWallet();

  const heartScale = new Animated.Value(0);
  const heartOpacity = new Animated.Value(1);

  useEffect(() => {
    if (showHeartAnimation) {
      animateHeart();
    }
  }, [showHeartAnimation]);

  const animateHeart = () => {
    heartScale.setValue(0);
    heartOpacity.setValue(1);
    
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.5,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.timing(heartOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => setShowHeartAnimation(false));
  };

  const handleDoubleTap = () => {
    if (!liked) {
      handleLike();
      setShowHeartAnimation(true);
    }
  };

  const handleLike = () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => newLiked ? prev + 1 : prev - 1);
    onLike?.(videoId, newLiked);
  };

  const handleBookmark = () => {
    const newBookmarked = !bookmarked;
    setBookmarked(newBookmarked);
    onBookmark?.(videoId, newBookmarked);
  };

  const handleGiftPress = () => {
    setShowGiftModal(true);
  };

  const handleGiftSelect = (gift) => {
    setSelectedGift(gift);
  };

  const handleSendGift = async () => {
    if (!selectedGift || selectedGift.price > balance) return;

    setSendingGift(true);
    const result = await sendGift(creatorId, selectedGift.id);
    
    if (result.success) {
      setShowGiftModal(false);
      setShowGiftAnimation(true);
    }
    
    setSendingGift(false);
  };

  const renderGiftItem = ({ item }) => (
    <GiftItem
      gift={item}
      isSelected={selectedGift?.id === item.id}
      onPress={handleGiftSelect}
      disabled={item.price > balance}
    />
  );

  return (
    <View style={styles.container}>
      {/* Double Tap Heart Animation */}
      {showHeartAnimation && (
        <Animated.View
          style={[
            styles.heartAnimation,
            {
              transform: [{ scale: heartScale }],
              opacity: heartOpacity,
            },
          ]}
        >
          <Icon name="heart" size={80} color={COLORS.secondary} />
        </Animated.View>
      )}

      {/* Like Button */}
      <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
        <Icon
          name={liked ? 'heart' : 'heart'}
          size={30}
          color={liked ? COLORS.secondary : COLORS.text}
        />
        <Text style={styles.actionText}>{likeCount}</Text>
      </TouchableOpacity>

      {/* Comment Button */}
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => onComment?.(videoId)}
      >
        <Icon name="message-circle" size={30} color={COLORS.text} />
        <Text style={styles.actionText}>{stats?.comments || 0}</Text>
      </TouchableOpacity>

      {/* Gift Button - NEW */}
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={handleGiftPress}
      >
        <Icon name="gift" size={30} color={COLORS.primary} />
        <Text style={styles.actionText}>{stats?.gifts || 0}</Text>
      </TouchableOpacity>

      {/* Bookmark Button */}
      <TouchableOpacity style={styles.actionButton} onPress={handleBookmark}>
        <Icon
          name={bookmarked ? 'bookmark' : 'bookmark'}
          size={30}
          color={bookmarked ? COLORS.primary : COLORS.text}
        />
        <Text style={styles.actionText}>{stats?.bookmarks || 0}</Text>
      </TouchableOpacity>

      {/* Share Button */}
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => onShare?.(videoId)}
      >
        <Icon name="share-2" size={30} color={COLORS.text} />
        <Text style={styles.actionText}>{stats?.shares || 0}</Text>
      </TouchableOpacity>

      {/* Profile Button */}
      <TouchableOpacity 
        style={styles.profileButton}
        onPress={() => onProfile?.()}
      >
        <View style={styles.profileImageContainer}>
          <Icon name="user" size={30} color={COLORS.text} />
        </View>
      </TouchableOpacity>

      {/* Gift Modal */}
      <Modal
        visible={showGiftModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowGiftModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send a Gift</Text>
              <TouchableOpacity onPress={() => setShowGiftModal(false)}>
                <Icon name="x" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {/* Balance Info */}
            <View style={styles.balanceInfo}>
              <Text style={styles.balanceLabel}>Your Balance:</Text>
              <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
            </View>

            {/* Gifts Grid */}
            <FlatList
              data={gifts}
              renderItem={renderGiftItem}
              keyExtractor={item => item.id}
              numColumns={3}
              columnWrapperStyle={styles.giftRow}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.giftGrid}
            />

            {/* Selected Gift Info */}
            {selectedGift && (
              <View style={styles.selectedGiftInfo}>
                <View style={styles.selectedGiftDetails}>
                  <Text style={styles.selectedGiftName}>{selectedGift.name}</Text>
                  <Text style={styles.selectedGiftPrice}>
                    ${selectedGift.price}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    (selectedGift.price > balance || sendingGift) && styles.sendButtonDisabled,
                  ]}
                  onPress={handleSendGift}
                  disabled={selectedGift.price > balance || sendingGift}
                >
                  <Text style={styles.sendButtonText}>
                    {sendingGift ? 'Sending...' : 'Send Gift'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Gift Animation */}
      {showGiftAnimation && selectedGift && (
        <GiftAnimation
          gift={selectedGift}
          visible={showGiftAnimation}
          onComplete={() => {
            setShowGiftAnimation(false);
            setSelectedGift(null);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    right: SPACING.md,
    alignItems: 'center',
    gap: SPACING.lg,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
  },
  profileButton: {
    marginTop: SPACING.sm,
  },
  profileImageContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  heartAnimation: {
    position: 'absolute',
    top: -40,
    left: -25,
    zIndex: 1000,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
  },
  balanceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.lg,
  },
  balanceLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  balanceAmount: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
  },
  giftGrid: {
    paddingBottom: SPACING.lg,
  },
  giftRow: {
    justifyContent: 'space-around',
    marginBottom: SPACING.md,
  },
  selectedGiftInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    padding: SPACING.md,
    borderRadius: 12,
    marginTop: SPACING.md,
  },
  selectedGiftDetails: {
    flex: 1,
  },
  selectedGiftName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
  },
  selectedGiftPrice: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 25,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default VideoActions;