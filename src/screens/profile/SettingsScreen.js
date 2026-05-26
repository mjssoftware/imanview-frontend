import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
 SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../../context/UserContext';
import { useAuth } from '../../context/AuthContext';
import SettingsItem from './components/SettingsItem';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const SettingsScreen = ({ navigation }) => {
  const { settings } = useUser();
  const { logout } = useAuth();

 const handleLogouttest = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Log Out', 
          onPress: async () => {
            try {
              await logout();
             
              navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
            } catch (e) {
              console.log("Logout Press Error:", e);
            }
          },
          style: 'destructive'
        },
      ]
    );
  };
const handleLogout = () => {
    console.log("Logout button pressed!");
    logout(); 
  };

  const settingsSections = [
    {
      title: 'Account',
      items: [
        {
          icon: 'user',
          title: 'Account Information',
          subtitle: 'Edit your profile, username, and personal info',
          onPress: () => navigation.navigate('AccountSettings'),
        },
        {
          icon: 'lock',
          title: 'Privacy',
          subtitle: 'Control who can see your content',
          onPress: () => navigation.navigate('PrivacySettings'),
        },
        {
          icon: 'bell',
          title: 'Notifications',
          subtitle: 'Manage your notification preferences',
          onPress: () => navigation.navigate('NotificationSettings'),
          badge: settings?.notifications?.unread > 0 ? settings.notifications.unread : null,
        },
      ],
    },
    {
      title: 'Content & Activity',
      items: [
        {
          icon: 'bookmark',
          title: 'Saved',
          subtitle: 'Videos you\'ve bookmarked',
          onPress: () => navigation.navigate('SavedVideos'),
        },
        {
          icon: 'clock',
          title: 'Watch History',
          subtitle: 'Videos you\'ve watched',
          onPress: () => navigation.navigate('WatchHistory'),
        },
        {
          icon: 'heart',
          title: 'Liked Videos',
          subtitle: 'Videos you\'ve liked',
          onPress: () => navigation.navigate('LikedVideos'),
        },
      ],
    },
    {
      title: 'Safety & Security',
      items: [
        {
          icon: 'shield',
          title: 'Security',
          subtitle: 'Password, two-factor authentication',
          onPress: () => navigation.navigate('Security'),
        },
        {
          icon: 'eye-off',
          title: 'Blocked Users',
          subtitle: 'Manage blocked accounts',
          onPress: () => navigation.navigate('BlockedUsers'),
        },
        {
          icon: 'flag',
          title: 'Report History',
          subtitle: 'View your reports and appeals',
          onPress: () => navigation.navigate('ReportHistory'),
        },
      ],
    },
    {
      title: 'Support & About',
      items: [
        {
          icon: 'help-circle',
          title: 'Help Center',
          subtitle: 'Get help with your account',
          onPress: () => navigation.navigate('Help'),
        },
        {
          icon: 'file-text',
          title: 'Terms of Service',
          subtitle: 'Read our terms and conditions',
          onPress: () => navigation.navigate('Terms'),
        },
        {
          icon: 'shield',
          title: 'Privacy Policy',
          subtitle: 'Learn how we handle your data',
          onPress: () => navigation.navigate('PrivacyPolicy'),
        },
      ],
    },
  ];

 return (
  <SafeAreaView style={{ flex: 1 }}>
   <View style={styles.container} pointerEvents="box-none">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>   
      <ScrollView 
       style={{ flex: 1, width: '100%' }}
       contentContainerStyle={[styles.scrollContainer, { flexGrow: 1 }]}
       showsVerticalScrollIndicator={true} 
        >
        {settingsSections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <SettingsItem key={itemIndex} {...item} />
              ))}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="log-out" size={20} color={COLORS.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 5.0.0</Text>
      </ScrollView>
</View>
</SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
   flex: 1,
  height: '100%', 
  width: '100%',
  position: 'absolute',
  top: 0,
  left: 0,
  backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: 45,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
   zIndex: 10,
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
  section: {
    marginTop: SPACING.xl,
  },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  sectionContent: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    marginTop: SPACING.xl,
    marginHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logoutText: {
    color: COLORS.error,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  version: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    textAlign: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
});

export default SettingsScreen;