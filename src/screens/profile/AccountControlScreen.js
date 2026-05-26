import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useUser } from '../../context/UserContext';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SPACING } from '../../utils/theme';

const AccountControlScreen = ({ navigation }) => {
  const { deactivateAccount, deleteAccount, isLoading } = useUser();
  const { logout } = useAuth();
  const [password, setPassword] = useState('');

  const handleAction = (type) => {
    if (!password) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    Alert.alert(
      type === 'delete' ? 'Delete Account' : 'Deactivate Account',
      'Are you sure? This action cannot be undone!',
      [
        { text: 'cancel', style: 'cancel' },
        { 
          text: 'destructive', 
          style: 'destructive', 
          onPress: async () => {
            const result = type === 'delete' ? await deleteAccount(password) : await deactivateAccount(password);
            if (result.success) {
              await logout();
            } else {
              Alert.alert('Error', result.error);
            }
          } 
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.warning}>Enter your password to delete or temporarily suspend your account.</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Password" 
          secureTextEntry 
          placeholderTextColor={COLORS.textMuted}
          onChangeText={setPassword}
        />
        
        <TouchableOpacity style={styles.deactivateBtn} onPress={() => handleAction('deactivate')}>
          <Text style={styles.btnText}>Deactivate Account</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleAction('delete')}>
          <Text style={styles.btnText}>Delete Account Permanently</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  warning: { color: COLORS.textSecondary, marginBottom: 20 },
  input: { backgroundColor: COLORS.surface, color: COLORS.text, padding: 15, borderRadius: 12, marginBottom: 20 },
  deactivateBtn: { backgroundColor: COLORS.surface, padding: 15, borderRadius: 12, alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: COLORS.border },
  deleteBtn: { backgroundColor: COLORS.error, padding: 15, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});

export default AccountControlScreen;