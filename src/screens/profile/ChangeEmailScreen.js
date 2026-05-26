import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../../context/UserContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const ChangeEmailScreen = ({ navigation }) => {
  const { changeEmail, isLoading, currentUser } = useUser();
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleUpdateEmail = async () => {
    if (!newEmail || !password) {
      Alert.alert('Error', 'Please!, Check All Filds!');
      return;
    }

    const result = await changeEmail(newEmail, password);
    if (result.success) {
      Alert.alert('Success', 'Changed!', [
        { text: 'go Back', onPress: () => navigation.goBack() }
      ]);
    } else {
      Alert.alert('Error', result.error || 'Something Want Wrong!');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Change Email</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.infoText}>Current Email: {currentUser?.email}</Text>
        
        <View style={styles.inputContainer}>
          <Text style={styles.label}>New Email</Text>
          <TextInput
            style={styles.input}
            placeholder="example@mail.com"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            value={newEmail}
            onChangeText={setNewEmail}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password to ensure your safety"
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, isLoading && { opacity: 0.7 }]} 
          onPress={handleUpdateEmail}
          disabled={isLoading}
        >
          {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>Save Changs</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backButton: { padding: 8 },
  headerTitle: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.text },
  content: { padding: SPACING.lg },
  infoText: { color: COLORS.textSecondary, marginBottom: SPACING.xl, fontSize: FONTS.sizes.md },
  inputContainer: { marginBottom: SPACING.lg },
  label: { color: COLORS.text, marginBottom: SPACING.xs, fontWeight: '500' },
  input: { backgroundColor: COLORS.surface, color: COLORS.text, padding: SPACING.md, borderRadius: 12, borderWhidth: 1, borderColor: COLORS.border },
  saveButton: { backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: 12, alignItems: 'center', marginTop: SPACING.lg },
  saveButtonText: { color: '#fff', fontWeight: 'bold', fontSize: FONTS.sizes.md }
});

export default ChangeEmailScreen;