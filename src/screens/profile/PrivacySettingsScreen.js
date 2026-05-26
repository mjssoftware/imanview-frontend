import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
 Modal, 
 Pressable,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../../context/UserContext';
import SettingsItem from './components/SettingsItem';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const PrivacySettingsScreen = ({ navigation }) => {
  const { settings, updatePrivacySettings } = useUser();
  const [privacy, setPrivacy] = useState(settings?.privacy || {});

  const [isModalVisible, setModalVisible] = useState(false);
  const [activeKey, setActiveKey] = useState(null);
  const [activeOptions, setActiveOptions] = useState([]);
  const [activeTitle, setActiveTitle] = useState('');

  const handleToggle = async (key, value) => {
    const updated = { ...privacy, [key]: value };
    setPrivacy(updated);
    
    const result = await updatePrivacySettings(updated);
    if (!result.success) {
      Alert.alert('Error', 'Failed to update privacy settings');
      setPrivacy(privacy);
    }
  };

    const openSelectModal = (option) => {
    setActiveKey(option.key);
    setActiveOptions(option.options);
    setActiveTitle(option.title);
    setModalVisible(true);
  };

 const handleSelectOption = async (value) => {
    const updatedPrivacy = { ...privacy, [activeKey]: value };
    setPrivacy(updatedPrivacy);
    setModalVisible(false);

    const result = await updatePrivacySettings(updated);
    if (!result.success) {
      Alert.alert('Error', 'Failed to update settings');
      setPrivacy(privacy);
    }
  };

  const privacyOptions = [
    {
      title: 'Private Account',
      description: 'When your account is private, only approved followers can see your videos.',
      key: 'isPrivate',
      type: 'toggle',
    },
    {
      title: 'Show Activity Status',
      description: 'Let others see when you\'re active on ImanView.',
      key: 'showActivity',
      type: 'toggle',
    },
    {
      title: 'Allow Duets',
      description: 'Allow others to create duets with your videos.',
      key: 'allowDuets',
      type: 'toggle',
    },
    {
      title: 'Allow Stitches',
      description: 'Allow others to stitch your videos.',
      key: 'allowStitches',
      type: 'toggle',
    },
    {
      title: 'Allow Downloads',
      description: 'Allow others to download your videos.',
      key: 'allowDownloads',
      type: 'toggle',
    },
    {
      title: 'Who Can Comment',
      description: 'Choose who can comment on your videos.',
      key: 'commentPermissions',
      type: 'select',
      value: privacy.commentPermissions || 'everyone',
      options: ['everyone', 'followers', 'none'],
    },
    {
      title: 'Who Can Message You',
      description: 'Choose who can send you direct messages.',
      key: 'messagePermissions',
      type: 'select',
      value: privacy.messagePermissions || 'everyone',
      options: ['everyone', 'followers', 'none'],
    },
    {
      title: 'Blocked Users',
      description: 'Manage users you\'ve blocked.',
      key: 'blocked',
      type: 'navigation',
      onPress: () => navigation.navigate('BlockedUsers'),
    },
  ];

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
        <Text style={styles.headerTitle}>Privacy</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {privacyOptions.map((option, index) => (
            <View key={index} style={styles.optionContainer}>
              {option.type === 'toggle' ? (
                <SettingsItem
                  title={option.title}
                  subtitle={option.description}
                  type="toggle"
                  value={privacy[option.key]}
                  onToggle={(value) => handleToggle(option.key, value)}
                />
              ) : option.type === 'select' ? (
                <TouchableOpacity
                  style={styles.selectContainer}
                  onPress={() => openSelectModal(option)}
                >
                  <View style={styles.selectInfo}>
                    <Text style={styles.selectTitle}>{option.title}</Text>
                    <Text style={styles.selectDescription}>{option.description}</Text>
                  </View>
                  <View style={styles.selectValue}>
                    <Text style={styles.selectValueText}>
                     {(privacy[option.key] || 'Everyone').charAt(0).toUpperCase() + (privacy[option.key] || 'everyone').slice(1)}
                    </Text>
                    <Icon name="chevron-right" size={20} color={COLORS.textMuted} />
                  </View>
                </TouchableOpacity>
              ) : (
                <SettingsItem
                  title={option.title}
                  subtitle={option.description}
                  type="arrow"
                  onPress={option.onPress}
                />
              )}
            </View>
          ))}

          <View style={styles.note}>
            <Icon name="info" size={16} color={COLORS.textMuted} />
            <Text style={styles.noteText}>
              Changes to your privacy settings may take a few minutes to apply.
            </Text>
          </View>
        </View>
      </ScrollView>
      {/* --- Selection Modal --- */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable 
          style={styles.modalOverlay} 
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{activeTitle}</Text>
            </View>
            
            {activeOptions.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={styles.modalOption}
                onPress={() => handleSelectOption(opt)}
              >
                <Text style={[
                  styles.modalOptionText,
                  privacy[activeKey] === opt && { color: COLORS.primary, fontWeight: 'bold' }
                ]}>
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </Text>
                {privacy[activeKey] === opt && (
                  <Icon name="check" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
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
  content: {
    padding: SPACING.lg,
  },
  optionContainer: {
    marginBottom: SPACING.md,
  },
  selectContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectInfo: {
    flex: 1,
  },
  selectTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    marginBottom: SPACING.xs,
  },
  selectDescription: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  selectValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  selectValueText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
  },
  note: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginTop: SPACING.xl,
    gap: SPACING.sm,
  },
  noteText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    lineHeight: 18,
  },
  // --- Modal Styles ---
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: SPACING.xl * 2,
  },
  modalHeader: {
    padding: SPACING.lg,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  modalOptionText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
});

export default PrivacySettingsScreen;