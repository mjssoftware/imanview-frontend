import 'react-native-gesture-handler'; 
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler'; 
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { MessagesProvider } from './src/context/MessagesContext';
import { VideoProvider } from './src/context/VideoContext';
import { WalletProvider } from './src/context/WalletContext';
import { UserProvider } from './src/context/UserContext';
import AuthStack from './src/navigation/AuthStack';
import AppNavigator from './src/navigation/AppNavigator';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from './src/utils/theme';

const AppContent = () => {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}> 
      <NavigationContainer>
        {isAuthenticated ? (
          <UserProvider>
            <WalletProvider>
              <VideoProvider>
                <MessagesProvider>
                  <AppNavigator />
                </MessagesProvider>
              </VideoProvider>
            </WalletProvider>
          </UserProvider>
        ) : (
          <AuthStack />
        )}
      </NavigationContainer>
    </GestureHandlerRootView>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}