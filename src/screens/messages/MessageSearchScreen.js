import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useMessages } from '../../context/MessagesContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';
import { format } from 'date-fns';

const MessageSearchScreen = ({ navigation, route }) => {
  const { conversationId } = route.params || {};
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const { searchMessages } = useMessages();

  const handleSearch = async (text) => {
    setSearchQuery(text);
    
    if (text.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const results = await searchMessages(text, conversationId);
    setSearchResults(results);
    setIsSearching(false);
  };

  const renderMessageResult = ({ item }) => (
    <TouchableOpacity 
      style={styles.resultItem}
      onPress={() => {
        navigation.navigate('Chat', {
          conversation: { id: item.conversationId },
          highlightMessageId: item.id,
        });
      }}
    >
      <Image 
        source={{ uri: item.senderAvatar || 'https://ui-avatars.com/api/?name=' + item.name }}
        style={styles.resultAvatar}
      />
      
      <View style={styles.resultContent}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultSender}>{item.senderName}</Text>
          <Text style={styles.resultTime}>
            {format(new Date(item.createdAt), 'MMM d, HH:mm')}
          </Text>
        </View>
        
        <Text style={styles.resultMessage} numberOfLines={2}>
          {item.content}
        </Text>
        
        <View style={styles.resultContext}>
          <Text style={styles.resultContextText}>
            in {item.conversationName || 'Conversation'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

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
        
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search messages..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={handleSearch}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Icon name="x" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Results */}
      <FlatList
        data={searchResults}
        renderItem={renderMessageResult}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.resultsList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          searchQuery.length >= 2 && !isSearching ? (
            <View style={styles.emptyState}>
              <Icon name="search" size={50} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No messages found</Text>
              <Text style={styles.emptyText}>
                Try different keywords or check your spelling
              </Text>
            </View>
          ) : searchQuery.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="message-circle" size={50} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>Search Messages</Text>
              <Text style={styles.emptyText}>
                Find messages by keyword, person, or date
              </Text>
            </View>
          ) : null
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
    marginRight: SPACING.sm,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: SPACING.md,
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
  resultsList: {
    padding: SPACING.md,
  },
  resultItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resultAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: SPACING.md,
  },
  resultContent: {
    flex: 1,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  resultSender: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  resultTime: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
  resultMessage: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
    lineHeight: 18,
  },
  resultContext: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  resultContextText: {
    color: COLORS.primary,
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
});

export default MessageSearchScreen;