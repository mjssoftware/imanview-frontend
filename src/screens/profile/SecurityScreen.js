import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useUser } from '../../context/UserContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const SecurityScreen = ({ navigation }) => {
  const { changePassword, isLoading } = useUser();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handlePasswordUpdate = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'The new password is not synced');
      return;
    }
    
    const result = await changePassword(currentPassword, newPassword);
    if (result.success) {
      Alert.alert('Success', 'Password has been changed!', [{ text: 'Go Back', onPress: () => navigation.goBack() }]);
    } else {
      Alert.alert('Error', result.error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Update Password</Text>
        
        <TextInput 
          style={styles.input} 
          placeholder="Current password" 
          secureTextEntry 
          placeholderTextColor={COLORS.textMuted}
          onChangeText={setCurrentPassword}
        />
        <TextInput 
          style={styles.input} 
          placeholder="New Password" 
          secureTextEntry 
          placeholderTextColor={COLORS.textMuted}
          onChangeText={setNewPassword}
        />
        <TextInput 
          style={styles.input} 
          placeholder="Confirm the new password" 
          secureTextEntry 
          placeholderTextColor={COLORS.textMuted}
          onChangeText={setConfirmPassword}
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handlePasswordUpdate}
          disabled={isLoading}
        >
          {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Update Password</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.md },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  content: { padding: 20 },
  title: { color: COLORS.textSecondary, marginBottom: 20 },
  input: { backgroundColor: COLORS.surface, color: COLORS.text, padding: 15, borderRadius: 12, marginBottom: 15 },
  button: { backgroundColor: COLORS.primary, padding: 15, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});

export default SecurityScreen;