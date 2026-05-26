import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useMessages } from '../../context/MessagesContext';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const GroupInfoScreen = ({ navigation, route }) => {
  const { conversation } = route.params;
  const [isEditing, setIsEditing] = useState(false);
  const [groupName, setGroupName] = useState(conversation.name);
  const [groupDescription, setGroupDescription] = useState(conversation.description || '');
  const [muteNotifications, setMuteNotifications] = useState(false);
  const [pinConversation, setPinConversation] = useState(false);

  const { user } = useAuth();
  const { 
    updateGroup, 
    addParticipants, 
    removeParticipant, 
    leaveGroup,
    deleteConversation 
  } = useMessages();

  const isAdmin = conversation.adminId === user?.id;
  const participants = conversation.participants || [];

  const handleUpdateGroup = () => {
    updateGroup(conversation.id, {
      name: groupName,
      description: groupDescription,
    });
    setIsEditing(false);
  };

  const handleAddParticipants = () => {
    navigation.navigate('SelectParticipants', {
      conversationId: conversation.id,
      excludeIds: participants.map(p => p.id),
      onSelect: (selectedUsers) => {
        addParticipants(conversation.id, selectedUsers);
      },
    });
  };

  const handleRemoveParticipant = (userId) => {
    Alert.alert(
      'Remove Participant',
      'Are you sure you want to remove this participant?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          onPress: () => removeParticipant(conversation.id, userId),
          style: 'destructive'
        },
      ]
    );
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      'Leave Group',
      'Are you sure you want to leave this group?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Leave', 
          onPress: () => {
            leaveGroup(conversation.id);
            navigation.popToTop();
          },
          style: 'destructive'
        },
      ]
    );
  };

  const handleDeleteGroup = () => {
    Alert.alert(
      'Delete Group',
      'This action cannot be undone. All messages will be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          onPress: async () => {
            await deleteConversation(conversation.id);
            navigation.popToTop();
          },
          style: 'destructive'
        },
      ]
    );
  };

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
        <Text style={styles.headerTitle}>Group Info</Text>
        {isAdmin && !isEditing && (
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => setIsEditing(true)}
          >
            <Icon name="edit-2" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        )}
        {isEditing && (
          <TouchableOpacity 
            style={styles.saveButton}
            onPress={handleUpdateGroup}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Group Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: conversation.avatar || 'https://ui-avatars.com/api/?name=' + item.name }}
              style={styles.avatar}
            />
            {isEditing && (
              <TouchableOpacity style={styles.changeAvatar}>
                <Icon name="camera" size={20} color={COLORS.text} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Group Name & Description */}
        <View style={styles.infoSection}>
          {isEditing ? (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Group Name</Text>
                <TextInput
                  style={styles.input}
                  value={groupName}
                  onChangeText={setGroupName}
                  placeholder="Enter group name"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={groupDescription}
                  onChangeText={setGroupDescription}
                  placeholder="Enter group description"
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </>
          ) : (
            <>
              <Text style={styles.groupName}>{groupName}</Text>
              {groupDescription ? (
                <Text style={styles.groupDescription}>{groupDescription}</Text>
              ) : null}
            </>
          )}
        </View>

        {/* Media & Links */}
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <View style={[styles.menuIcon, { backgroundColor: COLORS.primary }]}>
              <Icon name="image" size={20} color={COLORS.text} />
            </View>
            <Text style={styles.menuText}>Media, Links & Docs</Text>
          </View>
          <Text style={styles.menuCount}>12</Text>
        </TouchableOpacity>

        {/* Notifications */}
        <View style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <View style={[styles.menuIcon, { backgroundColor: COLORS.secondary }]}>
              <Icon name="bell" size={20} color={COLORS.text} />
            </View>
            <Text style={styles.menuText}>Mute Notifications</Text>
          </View>
          <Switch
            value={muteNotifications}
            onValueChange={setMuteNotifications}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.text}
          />
        </View>

        {/* Pin Conversation */}
        <View style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <View style={[styles.menuIcon, { backgroundColor: COLORS.success }]}>
              <Icon name="pin" size={20} color={COLORS.text} />
            </View>
            <Text style={styles.menuText}>Pin Conversation</Text>
          </View>
          <Switch
            value={pinConversation}
            onValueChange={setPinConversation}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.text}
          />
        </View>

        {/* Participants */}
        <View style={styles.participantsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Participants ({participants.length})
            </Text>
            {isAdmin && (
              <TouchableOpacity onPress={handleAddParticipants}>
                <Icon name="user-plus" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            )}
          </View>

          {participants.map((participant) => (
            <View key={participant.id} style={styles.participantItem}>
              <Image 
                source={{ uri: participant.avatar || 'https://ui-avatars.com/api/?name=' + item.name }}
                style={styles.participantAvatar}
              />
              <View style={styles.participantInfo}>
                <Text style={styles.participantName}>{participant.name}</Text>
                {participant.id === conversation.adminId && (
                  <Text style={styles.adminBadge}>Admin</Text>
                )}
              </View>
              {isAdmin && participant.id !== user?.id && (
                <TouchableOpacity 
                  style={styles.removeButton}
                  onPress={() => handleRemoveParticipant(participant.id)}
                >
                  <Icon name="user-minus" size={20} color={COLORS.error} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          {isAdmin ? (
            <TouchableOpacity 
              style={styles.dangerButton}
              onPress={handleDeleteGroup}
            >
              <Icon name="trash-2" size={20} color={COLORS.error} />
              <Text style={styles.dangerButtonText}>Delete Group</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={styles.dangerButton}
              onPress={handleLeaveGroup}
            >
              <Icon name="log-out" size={20} color={COLORS.error} />
              <Text style={styles.dangerButtonText}>Leave Group</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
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
  editButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  saveButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  changeAvatar: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  infoSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  groupName: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  groupDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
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
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginBottom: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  menuText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  menuCount: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  participantsSection: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  participantAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: SPACING.md,
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  adminBadge: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  removeButton: {
    padding: SPACING.sm,
  },
  dangerZone: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    paddingVertical: SPACING.md,
    borderRadius: 12,
    gap: SPACING.sm,
  },
  dangerButtonText: {
    color: COLORS.error,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default GroupInfoScreen;