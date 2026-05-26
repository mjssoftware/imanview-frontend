import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../../context/UserContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const AccountSettingsScreen = ({ navigation }) => {
  const { currentUser } = useUser();

  const accountOptions = [
    {
      title: 'User Information',
      items: [
        {
          label: 'Username',
          value: `@${currentUser?.username || 'user'}`,
          icon: 'at-sign',
          onPress: () => navigation.navigate('EditProfile'), 
        },
        {
          label: 'Email',
          value: currentUser?.email || 'Email not Found!',
          icon: 'mail',
          onPress: () => navigation.navigate('ChangeEmail'), 
        },
      ],
    },
    {
      title: 'Security & Access',
      items: [
        {
          label: 'Password',
          value: 'Update your password',
          icon: 'lock',
          onPress: () => navigation.navigate('Security'), 
        },
        {
          label: 'Account Control',
          value: 'Deactivate or delete account',
          icon: 'shield',
          onPress: () => navigation.navigate('AccountControl'), 
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account Information</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {accountOptions.map((section, idx) => (
            <View key={idx} style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.card}>
                {section.items.map((item, index) => (
                  <TouchableOpacity 
                    key={index} 
                    style={[
                      styles.item, 
                      index === section.items.length - 1 && { borderBottomWidth: 0 }
                    ]}
                    onPress={item.onPress}
                  >
                    <View style={styles.itemLeft}>
                      <View style={styles.iconBg}>
                        <Icon name={item.icon} size={20} color={COLORS.primary} />
                      </View>
                      <View>
                        <Text style={styles.itemLabel}>{item.label}</Text>
                        <Text style={styles.itemValue}>{item.value}</Text>
                      </View>
                    </View>
                    <Icon name="chevron-right" size={20} color={COLORS.textMuted} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
          
          <Text style={styles.footerNote}>
            Your account information is encrypted and secure on ImanView servers.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  content: { padding: SPACING.lg },
  sectionContainer: { marginBottom: SPACING.xl },
  sectionTitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  iconBg: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 0, 80, 0.1)', // Primary color with low opacity
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemLabel: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 2 },
  itemValue: { fontSize: 16, color: COLORS.text, fontWeight: '500' },
  footerNote: {
    textAlign: 'center',
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: SPACING.md,
  }
});

export default AccountSettingsScreen;