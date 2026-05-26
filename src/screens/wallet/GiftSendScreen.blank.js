import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useWallet } from '../../context/WalletContext';
import { useAuth } from '../../context/AuthContext';
import GiftItem from './components/GiftItem';
import GiftAnimation from './components/GiftAnimation';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const GiftSendScreen = ({ navigation, route }) => {
  const { creator } = route.params;
  const [selectedGift, setSelectedGift] = useState(null);
  const [message, setMessage] = useState('');
  const [showAnimation, setShowAnimation] = useState(false);
  const [sending, setSending] = useState(false);

  const { gifts, balance, sendGift, loadGifts } = useWallet();
  const { user } = useAuth();

  useEffect(() => {
    loadGifts();
  }, []);

  const handleSendGift = async () => {
    if (!selectedGift) {
      Alert.alert('Error', 'Please select a gift');
      return;
    }

    if (balance < selectedGift.price) {
      Alert.alert(
        'Insufficient Balance',
        'Please add funds to your wallet to send this gift.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Funds', onPress: () => navigation.navigate('Deposit') }
        ]
      );
      return;
    }

    setSending(true);
    const result = await sendGift(creator.id, selectedGift.id, message);
    
    if (result.success) {
      setShowAnimation(true);
      setTimeout(() => {
        setShowAnimation(false);
        Alert.alert(
          'Gift Sent! 🎁',
          `You sent a ${selectedGift.name} to ${creator.name}`,
          [
            { 
              text: 'OK', 
              onPress: () => navigation.goBack()
            }
          ]
        );
      }, 2500);
    } else {
      Alert.alert('Error', result.error);
    }
    setSending(false);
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
        <Text style={styles.headerTitle}>Send Gift</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Creator Info */}
        <View style={styles.creatorSection}>
          <Image 
            source={{ uri: creator.avatar || 'https://via.placeholder.com/80' }}
            style={styles.creatorAvatar}
          />
          <Text style={styles.creatorName}>{creator.name}</Text>
          <Text style={styles.creatorUsername}>@{creator.username}</Text>
        </View>

        {/* Balance Info */}
        <View style={styles.balanceCard}>
          <Icon name="credit-card" size={24} color={COLORS.primary} />
          <View style={styles.balanceInfo}>
            <Text style={styles.balanceLabel}>Your Balance</Text>
            <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
          </View>
          <TouchableOpacity 
            style={styles.addFundsButton}
            onPress={() => navigation.navigate('Deposit')}
          >
            <Text style={styles.addFundsText}>Add</Text>
          </TouchableOpacity>
        </View>

        {/* Gift Selection */}
        <View style={styles.giftSection}>
          <Text style={styles.sectionTitle}>Choose a Gift</Text>
          <View style={styles.giftGrid}>
            {gifts.map((gift) => (
              <GiftItem
                key={gift.id}
                gift={gift}
                isSelected={selectedGift?.id === gift.id}
                onPress={setSelectedGift}
                disabled={gift.price > balance}
              />
            ))}
          </View>
        </View>

        {/* Selected Gift Preview */}
        {selectedGift && (
          <View style={styles.selectedGiftPreview}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle}>Selected Gift</Text>
              <TouchableOpacity onPress={() => setSelectedGift(null)}>
                <Icon name="x" size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.previewContent}>
              <Image 
                source={{ uri: selectedGift.image }} 
                style={styles.previewImage} 
              />
              <View style={styles.previewDetails}>
                <Text style={styles.previewName}>{selectedGift.name}</Text>
                <Text style={styles.previewPrice}>
                  ${selectedGift.price}
                </Text>
                {selectedGift.description && (
                  <Text style={styles.previewDescription}>
                    {selectedGift.description}
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Message Input */}
        <View style={styles.messageSection}>
          <Text style={styles.sectionTitle}>Add a Message (Optional)</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Say something nice..."
            placeholderTextColor={COLORS.textMuted}
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={100}
          />
          <Text style={styles.charCount}>
            {message.length}/100
          </Text>
        </View>

        {/* Send Button */}
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!selectedGift || sending) && styles.sendButtonDisabled
          ]}
          onPress={handleSendGift}
          disabled={!selectedGift || sending}
        >
          <Icon name="gift" size={24} color={COLORS.text} />
          <Text style={styles.sendButtonText}>
            {sending ? 'Sending...' : 'Send Gift'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Gift Animation */}
      {showAnimation && selectedGift && (
        <GiftAnimation
          gift={selectedGift}
          visible={showAnimation}
          onComplete={() => {}}
        />
      )}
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
  creatorSection: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  creatorAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: SPACING.md,
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  creatorName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  creatorUsername: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  balanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  balanceInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  balanceLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  balanceAmount: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addFundsButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
  },
  addFundsText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  giftSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  giftGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  selectedGiftPreview: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  previewTitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  previewContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: SPACING.md,
  },
  previewDetails: {
    flex: 1,
  },
  previewName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  previewPrice: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  previewDescription: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  messageSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  messageInput: {
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    gap: SPACING.sm,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
});

export default GiftSendScreen;