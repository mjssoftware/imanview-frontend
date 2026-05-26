import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Modal,
  FlatList,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useWallet } from '../../../context/WalletContext';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const VideoActions = ({ 
  videoId,
  creatorId,
  creatorName,
  creatorAvatar,
  stats,
  onLike,
  onComment,
  onShare,
  onBookmark,
  onProfile,
}) => {
  const [liked, setLiked] = useState(stats?.isLiked || false);
  const [bookmarked, setBookmarked] = useState(stats?.isBookmarked || false);
  const [likeCount, setLikeCount] = useState(stats?.likes || 0);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [selectedGift, setSelectedGift] = useState(null);
  
  const navigation = useNavigation();
  const { gifts, balance, sendGift, loadGifts } = useWallet();

  const heartScale = new Animated.Value(0);
  const heartOpacity = new Animated.Value(1);

  useEffect(() => {
    if (showHeartAnimation) {
      animateHeart();
    }
  }, [showHeartAnimation]);

  useEffect(() => {
    loadGifts();
  }, []);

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
    // Navigate to gift send screen
    navigation.navigate('GiftSend', {
      creator: {
        id: creatorId,
        name: creatorName,
        username: creatorName,
        avatar: creatorAvatar,
      }
    });
  };

  const handleQuickGift = async (gift) => {
     if (!gift) return;

    if (gift.price > balance) {
      Alert.alert(
        'Insufficient Balance',
        'Please add funds to your wallet to send this gift.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Funds', onPress: () => navigation.navigate('Deposit') }
        ]
      );
      return;
    }

    setSelectedGift(gift);
   const result = await sendGift(
        creatorId, 
        gift._id,
        'Quick Gift 🎁', 
        1, 
        videoId
      );;
    
    if (result.success) {
      // Show success message or animation
    }
  };

  const renderQuickGifts = () => (
    <View style={styles.quickGifts}>
      <Text style={styles.quickGiftsTitle}>Quick Gifts</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {gifts.slice(0, 5).map((gift) => (
          <TouchableOpacity
            key={gift._id}
            style={[
              styles.quickGiftItem,
              gift.price > balance && styles.quickGiftDisabled
            ]}
            onPress={() => handleQuickGift(gift)}
            disabled={gift.price > balance}
          >
            <Image source={{ uri: gift.imageUrl }} style={styles.quickGiftImage} />
            <Text style={styles.quickGiftPrice}>{gift.price} ETB</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={styles.quickGiftMore}
          onPress={handleGiftPress}
        >
          <Icon name="chevron-right" size={24} color={COLORS.text} />
          <Text style={styles.quickGiftMoreText}>More</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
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
          <Icon name="heart" size={80} color={'#FF2D55'} />
        </Animated.View>
      )}

      {/* Like Button */}
      <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
        <Icon
          name={liked ? 'heart' : 'heart'}
          size={35}
          color={liked ? '#FF2D55' : '#FFFFFF'}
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

      {/* Gift Button */}
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={handleGiftPress}
      >
        <View style={styles.giftButtonContainer}>
          <Icon name="gift" size={30} color={COLORS.primary} />
          {stats?.gifts > 0 && (
            <View style={styles.giftBadge}>
              <Text style={styles.giftBadgeText}>{stats.gifts}</Text>
            </View>
          )}
        </View>
        <Text style={styles.actionText}>Gift</Text>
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
       onPress={() => navigation.navigate('Profile', { userId: creatorId })}
      >
        <Image 
          source={{ uri: creatorAvatar || 'https://via.placeholder.com/150/cccccc/ffffff?text=User' }}
          style={styles.profileImage}
        />
      </TouchableOpacity>

      {/*  Quick Gifts Row */}
      {!showGiftModal && (
        <View style={styles.quickGiftsContainer}>
          {renderQuickGifts()}
        </View>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowradius: 4,
   elevation: 5,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold', 
    marginTop: SPACING.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
   textShadowOffset: { width: -1, height: 1 },
   textShadowRadius: 10,
  },
  giftButtonContainer: {
    position: 'relative',
  },
  giftBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.background,
  },
  giftBadgeText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  profileButton: {
    marginTop: SPACING.sm,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  heartAnimation: {
    position: 'absolute',
    top: -40,
    left: -25,
    zIndex: 1000,
  },
  quickGiftsContainer: {
    position: 'absolute',
    bottom: 0,
    right: 70,
    width: 200,
  },
  quickGifts: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    padding: SPACING.sm,
    borderWidth: 1,
   borderColor: 'rgba(255,255,255,0.1)',
  },
  quickGiftsTitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  quickGiftItem: {
    alignItems: 'center',
    marginRight: SPACING.sm,
    padding: SPACING.xs,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
  },
  quickGiftDisabled: {
    opacity: 0.5,
  },
  quickGiftImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 2,
  },
  quickGiftPrice: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  quickGiftMore: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  quickGiftMoreText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
  },
});

export default VideoActions;