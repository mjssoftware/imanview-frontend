import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { userAPI } from '../../api/user'; 
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const UserListScreen = ({ route, navigation }) => {
  const { userId, type } = route.params; 
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
    
    navigation.setOptions({ title: type });
  }, [userId, type]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      let data;
      if (type === 'Followers') {
        data = await userAPI.getFollowers(userId);
      } else {
        data = await userAPI.getFollowing(userId);
      }
      setUsers(data || []);
    } catch (error) {
      console.log('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderUserItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.userItem}
      onPress={() => navigation.push('UserProfile', { userId: item.id })}
    >
      <Image 
        source={{ uri: item.avatar || 'https://ui-avatars.com/api/?name=' + item.name }} 
        style={styles.avatar} 
      />
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userUsername}>@{item.username}</Text>
      </View>
      <TouchableOpacity style={styles.followButton}>
        <Text style={styles.followButtonText}>View</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={users}
          renderItem={renderUserItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No {type.toLowerCase()} yet</Text>
          }
          contentContainerStyle={{ padding: SPACING.md }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: SPACING.sm,
  },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: SPACING.md },
  userInfo: { flex: 1 },
  userName: { color: COLORS.text, fontSize: FONTS.sizes.md, fontWeight: '600' },
  userUsername: { color: COLORS.textSecondary, fontSize: FONTS.sizes.sm },
  followButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 20,
  },
  followButtonText: { color: COLORS.background, fontWeight: 'bold' },
  emptyText: { color: COLORS.textSecondary, textAlign: 'center', marginTop: 50 },
});

export default UserListScreen;