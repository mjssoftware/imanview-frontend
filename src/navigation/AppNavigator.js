import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MainTabNavigator from './MainTabNavigator';

import EditProfileScreen from '../screens/profile/EditProfileScreen';
import FollowersScreen from '../screens/profile/FollowersScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import BlockedUserScreen from '../screens/profile/BlockedUserScreen';
import PrivacySettingsScreen from '../screens/profile/PrivacySettingsScreen';
import AccountSettingsScreen from '../screens/profile/AccountSettingsScreen';
import ChangeEmailScreen from '../screens/profile/ChangeEmailScreen';
import AccountControlScreen from '../screens/profile/AccountControlScreen';
import SecurityScreen from '../screens/profile/SecurityScreen';
import UserListScreen from '../screens/profile/UserListScreen';

import ChatScreen from '../screens/messages/ChatScreen';
import CallScreen from '../screens/messages/CallScreen';
import GroupInfoScreen from '../screens/messages/GroupInfoScreen';
import MessageSearchScreen from '../screens/messages/MessageSearchScreen';
import NewChatScreen from '../screens/messages/NewChatScreen';

import CameraView from '../screens/upload/components/CameraView';
import GalleryScreen from '../screens/upload/GalleryScreen';
import VideoEditorScreen from '../screens/upload/VideoEditorScreen';
import VideoDetailsScreen from '../screens/upload/VideoDetailsScreen';
import UploadProgressScreen from '../screens/upload/UploadProgressScreen';
import UploadCompleteScreen from '../screens/upload/UploadCompleteScreen';

import DepositScreen from '../screens/wallet/DepositScreen';
import WithdrawScreen from '../screens/wallet/WithdrawScreen';
import GiftsScreen from '../screens/wallet/GiftsScreen';
import GiftSendScreen from '../screens/wallet/GiftSendScreen';
import SubscriptionScreen from '../screens/wallet/SubscriptionScreen';
import TransactionsScreen from '../screens/wallet/TransactionsScreen';
import WithdrawCompleteScreen from '../screens/wallet/WithdrawCompleteScreen';

import CommentsScreen from '../screens/feed/CommentsScreen';
import VideoPlayer from '../screens/feed/VideoPlayer';


const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>

      {/*MainTabs */}
<Stack.Screen name="MainTabs" component={MainTabNavigator} />

      {/* Profile & Settings */}
<Stack.Screen name="EditProfile" component={EditProfileScreen} />
<Stack.Screen name="Followers" component={FollowersScreen} />
<Stack.Screen name="Settings" component={SettingsScreen}  />
<Stack.Screen name="BlockedUser" component={BlockedUserScreen} />
<Stack.Screen name="PrivacySettings" component={PrivacySettingsScreen} />
<Stack.Screen name="AccountSettings" component={AccountSettingsScreen} />
<Stack.Screen name="ChangeEmail" component={ChangeEmailScreen} />
<Stack.Screen name="AccountControl" component={AccountControlScreen} />
<Stack.Screen name="Security" component={SecurityScreen} />
<Stack.Screen name="UserList" component={UserListScreen} />

      {/* Wallet */}
<Stack.Screen name="Deposit" component={DepositScreen} />
<Stack.Screen name="Withdraw" component={WithdrawScreen} />
<Stack.Screen name="WithdrawComplete" component={WithdrawCompleteScreen} options={{ headerShown: false }} />
<Stack.Screen name="Gifts" component={GiftsScreen} />
<Stack.Screen name="GiftSend" component={GiftSendScreen} />
<Stack.Screen name="Subscriptions" component={SubscriptionScreen} />
<Stack.Screen name="Transactions" component={TransactionsScreen} />
      
      {/*UPLOAD */}
<Stack.Screen name="Camera" component={CameraView} options={{ headerShown: false }} />
<Stack.Screen name="Gallery" component={GalleryScreen} />
<Stack.Screen name="VideoEditor" component={VideoEditorScreen} />
<Stack.Screen name="VideoDetails" component={VideoDetailsScreen} />
<Stack.Screen name="UploadProgress" component={UploadProgressScreen} options={{ headerShown: false }} />
<Stack.Screen name="UploadComplete" component={UploadCompleteScreen} options={{ headerShown: false }} />

      {/* Messages */}
<Stack.Screen name="Chat" component={ChatScreen} />
<Stack.Screen name="Call" component={CallScreen} options={{ headerShown: false }} />
<Stack.Screen name="GroupInfo" component={GroupInfoScreen} />
<Stack.Screen name="MessageSearch" component={MessageSearchScreen} />
<Stack.Screen name="NewChat" component={NewChatScreen} />

      
      {/* Feed Extras */}
<Stack.Screen name="Comments" component={CommentsScreen}
options={{ 
      presentation: 'transparentModal',
      animationEnabled: true 
    }}
 />
<Stack.Screen name="VideoPlayer" component={VideoPlayer}  />
    </Stack.Navigator>
  );
};

export default AppNavigator;