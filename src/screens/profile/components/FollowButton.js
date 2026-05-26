import React, { useState, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../../../context/UserContext';
import { COLORS, FONTS, SPACING } from '../../../utils/theme';

const FollowButton = ({ userId, initialIsFollowing, onFollowChange }) => {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const { followUser, unfollowUser } = useUser();
  
  const scaleAnim = new Animated.Value(1);

  useEffect(() => {
    setIsFollowing(initialIsFollowing);
  }, [initialIsFollowing]);

  const handlePress = async () => {
    if (isLoading) return;

    // Animate button press
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

 const previousState = isFollowing;
  setIsFollowing(!isFollowing); 

  setIsLoading(true);
  try {
    let result;
    if (previousState) {
      result = await unfollowUser(userId);
    } else {
      result = await followUser(userId);
    }

    if (!result.success) {
     
      setIsFollowing(previousState);
    } else {
      onFollowChange?.(!previousState);
    }
  } catch (error) {
    setIsFollowing(previousState);
  } finally {
    setIsLoading(false);
  }
};

  const getButtonStyle = () => {
    if (isFollowing) {
      return [styles.button, styles.followingButton];
    }
    return [styles.button, styles.followButton];
  };

  const getButtonText = () => {
    if (isFollowing) {
      return isHovered ? 'Unfollow' : 'Following';
    }
    return 'Follow';
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={getButtonStyle()}
        onPress={handlePress}
        disabled={isLoading}
        activeOpacity={0.8}
        onPressIn={() => setIsHovered(true)}
        onPressOut={() => setIsHovered(false)}
      >
        {isLoading ? (
          <ActivityIndicator 
            size="small" 
            color={isFollowing ? COLORS.text : COLORS.text} 
          />
        ) : (
          <>
            <Icon 
              name={isFollowing ? 'check' : 'user-plus'} 
              size={16} 
              color={isFollowing ? COLORS.text : COLORS.text} 
            />
            <Text style={styles.buttonText}>
              {getButtonText()}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: 25,
    gap: SPACING.sm,
  },
  followButton: {
    backgroundColor: COLORS.primary,
  },
  followingButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
  },
});

export default FollowButton;