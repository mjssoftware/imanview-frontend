import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  Switch,
  ScrollView,
  Alert,
 ActivityIndicator,
 KeyboardAvoidingView, 
 Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useMessages } from '../../context/MessagesContext';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../api/user';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const NewChatScreen = ({ navigation }) => {
  const [step, setStep] = useState('select'); // select, group, chat
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = React.useRef(null);

  const { user } = useAuth();
  const { createDirectConversation, createGroup } = useMessages();

  useEffect(() => {
    loadUsers();
  }, []);
const loadUsers = async () => {
  try {
    setIsLoading(true);
    const response = await userAPI.getSuggestions(20);
    
    const suggestedData = response.data || []; 
    
    console.log("የመጡ ተጠቃሚዎች ብዛት:", suggestedData.length);
    
   
    setUsers(suggestedData.filter(u => (u.userId?.id || u.userId) !== user?.id));
  } catch (error) {
    console.log('Error loading users:', error);
  } finally {
    setIsLoading(false);
  }
};

const handleSearch = (text) => {
  setSearchQuery(text);

  if (searchRef.current) {
    clearTimeout(searchRef.current);
  }

  if (text.length > 2) {
    setIsLoading(true);
    
    searchRef.current = setTimeout(async () => {
      try {
      
        const response = await userAPI.getSuggestions(text);
        
        const finalResults = response.data || []; 
        
        setUsers(finalResults.filter(u => (u.userId?.id || u.userId) !== user?.id));
      } catch (error) {
        console.log('Search error:', error);
      } finally {
        setIsLoading(false);
      }
    }, 500);
  } else if (text.length === 0) {
    loadUsers();
  }
};

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
  };

  const handleNext = () => {
    if (selectedUsers.length === 0) return;

    if (selectedUsers.length === 1) {
      // Direct chat
      handleCreateDirectChat(selectedUsers[0]);
    } else {
      // Group chat
      setStep('group');
    }
  };

  const handleCreateDirectChat = async (item) => {
    try {
      const actualId = item.userId?.id || item.userId;

      const conversation = await createDirectConversation(actualId);
      navigation.replace('Chat', { conversation });
    } catch (error) {
      Alert.alert('Error', 'Failed to create conversation');
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    try {
      setIsLoading(true);
      const conversation = await createGroup(
        groupName,
        selectedUsers,
        groupDescription
      );
      navigation.replace('Chat', { conversation });
    } catch (error) {
      Alert.alert('Error', 'Failed to create group');
    } finally {
      setIsLoading(false);
    }
  };

  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.userItem,
        selectedUsers.includes(item.id) && styles.userItemSelected
      ]}
      onPress={() => toggleUserSelection(item.id)}
    >
      <Image
        source={{ uri: item.avatar || 'https://ui-avatars.com/api/?name=' + item.name }}
        style={styles.userAvatar}
      />
      
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userUsername}>@{item.username}</Text>
        {item.bio && ( <Text style={styles.userBio} numberOfLines={1}>{item.bio}</Text> )}
      </View>

      {selectedUsers.includes(item.id) && (
        <View style={styles.selectedIndicator}>
          <Icon name="check" size={16} color={COLORS.text} />
        </View>
      )}
    </TouchableOpacity>
  );

  if (step === 'group') {
    return (
     <KeyboardAvoidingView 
       behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
       style={styles.container}
        >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setStep('select')}
          >
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Group</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={handleCreateGroup}
            disabled={!groupName.trim() || isLoading}
          >
            <Text style={[
              styles.createButtonText,
              (!groupName.trim() || isLoading) && styles.createButtonDisabled
            ]}>
              Create
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Group Avatar */}
          <View style={styles.avatarSection}>
            <TouchableOpacity style={styles.avatarContainer}>
              <View style={styles.avatarPlaceholder}>
                <Icon name="users" size={40} color={COLORS.primary} />
              </View>
              <View style={styles.addAvatar}>
                <Icon name="camera" size={16} color={COLORS.text} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Group Name */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>Group Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter group name"
              placeholderTextColor={COLORS.textMuted}
              value={groupName}
              onChangeText={setGroupName}
            />
          </View>

          {/* Group Description */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="What's this group about?"
              placeholderTextColor={COLORS.textMuted}
              value={groupDescription}
              onChangeText={setGroupDescription}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Selected Members */}
          <View style={styles.membersSection}>
            <Text style={styles.sectionTitle}>
              {selectedUsers.length} Members
            </Text>
            <FlatList
              data={selectedUsers}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => {
                const user = users.find(u => u.id === item);
                return (
                  <View style={styles.memberChip}>
                    <Image
                      source={{ uri: user?.avatar || 'https://ui-avatars.com/api/?name=' + item.name }}
                      style={styles.memberAvatar}
                    />
                    <Text style={styles.memberName} numberOfLines={1}>
                      {user?.name}
                    </Text>
                  </View>
                );
              }}
              keyExtractor={item => item}
            />
          </View>
        </ScrollView>
     </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="x" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Chat</Text>
        {selectedUsers.length > 0 && (
          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
          >
            <Text style={styles.nextButtonText}>Next</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search users..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>

      {/* Selected Users Preview */}
      {selectedUsers.length > 0 && (
        <View style={styles.selectedPreview}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {selectedUsers.map(userId => {
              const user = users.find(u => u.id === userId);
              return (
                <View key={userId} style={styles.selectedChip}>
                  <Image
                    source={{ uri: user?.avatar || 'https://ui-avatars.com/api/?name=' + user?.name }}
                    style={styles.selectedAvatar}
                  />
                  <Text style={styles.selectedName} numberOfLines={1}>
                    {user?.name}
                  </Text>
                  <TouchableOpacity
                    style={styles.removeSelected}
                    onPress={() => toggleUserSelection(userId)}
                  >
                    <Icon name="x" size={12} color={COLORS.text} />
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}
     
      {/* Users List */}
      <FlatList
       data={users.filter(u => 
  (u?.name?.toLowerCase() || "").includes(searchQuery?.toLowerCase() || "") ||
  (u?.username?.toLowerCase() || "").includes(searchQuery?.toLowerCase() || "")
)}
        renderItem={renderUserItem}
        keyExtractor={item => item.id}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        contentContainerStyle={styles.usersList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.loadingContainer}>
           <ActivityIndicator size="small" color={COLORS.primary} />
           </View>
             ) : (
              <View style={styles.emptyState}>
            <Icon name="users" size={50} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No users found</Text>
            <Text style={styles.emptyText}>
              Try searching with a different name
            </Text>
          </View>
         )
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
  nextButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  createButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  createButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    margin: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: 25,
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
  selectedPreview: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  selectedChip: {
    alignItems: 'center',
    marginRight: SPACING.md,
    position: 'relative',
  },
  selectedAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: SPACING.xs,
  },
  selectedName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    maxWidth: 60,
    textAlign: 'center',
  },
  removeSelected: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  usersList: {
    padding: SPACING.md,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  userItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceLight,
  },
  userAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: SPACING.md,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  userUsername: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  userBio: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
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
  content: {
    flex: 1,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  addAvatar: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  inputSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  membersSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  memberChip: {
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  memberAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: SPACING.xs,
  },
  memberName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    maxWidth: 60,
    textAlign: 'center',
  },
loadingContainer: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default NewChatScreen;