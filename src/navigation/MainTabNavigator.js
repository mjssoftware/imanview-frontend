import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Feather';

import FeedScreen from '../screens/feed/FeedScreen';
import ConversationsScreen from '../screens/messages/ConversationsScreen';
import UploadScreen from '../screens/upload/UploadScreen';
import WalletScreen from '../screens/wallet/WalletScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FF0050',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: { backgroundColor: '#000', borderTopWidth: 0, height: 60 },
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={FeedScreen} 
        options={{ tabBarIcon: ({ color }) => <Icon name="home" size={24} color={color} /> }}
      />
      <Tab.Screen 
        name="Messages" 
        component={ConversationsScreen} 
        options={{ tabBarIcon: ({ color }) => <Icon name="message-circle" size={24} color={color} /> }}
      />
      <Tab.Screen 
        name="Upload" 
        component={UploadScreen} 
        options={{ tabBarIcon: ({ color }) => <Icon name="plus-square" size={28} color={color} />, title: '' }}
      />
      <Tab.Screen 
        name="Wallet" 
        component={WalletScreen} 
        options={{ tabBarIcon: ({ color }) => <Icon name="credit-card" size={24} color={color} /> }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ tabBarIcon: ({ color }) => <Icon name="user" size={24} color={color} /> }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;