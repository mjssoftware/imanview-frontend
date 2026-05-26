import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useUser } from '../../context/UserContext';
import ProfileHeader from './components/ProfileHeader';
import ProfileTabs from './components/ProfileTabs';
import { COLORS } from '../../utils/theme';

const ProfileScreen = ({ navigation, route }) => {
  const { userId } = route.params || {};
  const { user } = useAuth();
  const { 
    currentUser, 
    userVideos, 
    likedVideos, 
    savedVideos,
    loadCurrentUser,
    loadUserVideos,
    loadFollowers,
    loadFollowing,
  } = useUser();

  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    Posts: 0,
    followers: 0,
    following: 0,
  });

  const isOwnProfile = !userId || userId === user?.id;
  const scrollY = new Animated.Value(0);

  useEffect(() => {
    loadProfileData();
  }, [userId]);

const loadProfileData = async () => {
    try {
      if (isOwnProfile) {
        setProfile(currentUser);
        setStats({
          posts: userVideos?.length || 0,
          followers: currentUser?.followersCount || 0,
          following: currentUser?.followingCount || 0,
        });
      } else {
        const otherUserProfile = await userAPI.getProfile(userId); 
        setProfile(otherUserProfile);
        setStats({
          posts: otherUserProfile.postsCount || 0,
          followers: otherUserProfile.followersCount || 0,
          following: otherUserProfile.followingCount || 0,
        });
      }
    } catch (error) {
      console.log("Profile loading error:", error);
    }
  };
 
  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfileData();
    setRefreshing(false);
  };

  const handleEditPress = () => {
    navigation.navigate('EditProfile');
  };

  const handleSettingsPress = () => {
    navigation.navigate('Settings');
  };

 const handleFollowersPress = (id) => {
  navigation.navigate('UserList', { userId: id, type: 'Followers' });
};

  const handleFollowingPress = (id) => {
    navigation.navigate('UserList', { userId: id, type: 'Following' });
  };

  const handleMessagePress = () => {
    navigation.navigate('Chat', { 
      conversation: {
        id: `direct_${userId}_${user.id}`,
        type: 'direct',
        participants: [profile],
      }
    });
  };

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <ProfileHeader
          profile={isOwnProfile ? currentUser : profile}
          isOwnProfile={isOwnProfile}
          stats={stats}
          onEditPress={handleEditPress}
          onSettingsPress={handleSettingsPress}
          onFollowersPress={handleFollowersPress}
          onFollowingPress={handleFollowingPress}
          onMessagePress={handleMessagePress}
          onFollowChange={(isFollowingNow) => {
          setStats(prev => ({
          ...prev,
          followers: isFollowingNow ? prev.followers + 1 : prev.followers - 1
        }));
        }}
        />

        <ProfileTabs
          userId={isOwnProfile ? user?.id : userId}
          videos={userVideos}
          likedVideos={likedVideos}
          savedVideos={savedVideos}
        />
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});

export default ProfileScreen;