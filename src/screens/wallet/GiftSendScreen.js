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
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useWallet } from '../../context/WalletContext';
import { useUser } from '../../context/UserContext';
import { useAuth } from '../../context/AuthContext';
import GiftAnimation from './components/GiftAnimation';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const GiftSendScreen = ({ navigation, route }) => {
  const { gift: initialGift, creator: initialCreator } = route.params;
  
  const [selectedGift, setSelectedGift] = useState(initialGift || null);
  const [creator, setCreator] = useState(initialCreator || null);
  const [message, setMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isPublic, setIsPublic] = useState(true);
  const [showAnimation, setShowAnimation] = useState(false);
  const [sending, setSending] = useState(false);
  const [step, setStep] = useState(initialGift ? 'send' : 'select');
  const [creatorSearch, setCreatorSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const { gifts, balance, sendGift, loadGifts } = useWallet();
  const { searchUsers } = useUser();
  const { user } = useAuth();

  useEffect(() => {
    loadGifts();
  }, []);

  useEffect(() => {
    if (creatorSearch.length >= 2) {
      searchForCreators();
    } else {
      setSearchResults([]);
    }
  }, [creatorSearch]);

  const searchForCreators = async () => {
    setIsSearching(true);
    const results = await searchUsers(creatorSearch);
    setSearchResults(results.users.filter(u => u.id !== user?.id));
    setIsSearching(false);
  };

  const handleSelectCreator = (selectedCreator) => {
    setCreator(selectedCreator);
    setStep('select');
    setCreatorSearch('');
  };

  const handleSelectGift = (gift) => {
    setSelectedGift(gift);
    setStep('send');
  };

  const handleSendGift = async () => {
    if (!selectedGift) {
      Alert.alert('Error', 'Please select a gift');
      return;
    }

    if (!creator) {
      Alert.alert('Error', 'Please select a creator');
      return;
    }

    const totalPrice = selectedGift.price * quantity;

    if (balance < totalPrice) {
      Alert.alert(
        'Insufficient Balance',
        `You need ETB ${totalPrice.toFixed(2)} to send this gift. Please add funds to your wallet.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Funds', onPress: () => navigation.navigate('Deposit') }
        ]
      );
      return;
    }

    setSending(true);
    const result = await sendGift(creator.id, selectedGift._id, message, quantity, isPublic);
    
    if (result.success) {
      setShowAnimation(true);
      setTimeout(() => {
        setShowAnimation(false);
        Alert.alert(
          'Gift Sent! 🎁',
          `You sent ${quantity > 1 ? `${quantity}x ` : ''}${selectedGift.name} to ${creator.name}`,
          [
            { 
              text: 'View Gift History', 
              onPress: () => navigation.navigate('Transactions', { filter: 'gifts' })
            },
            { 
              text: 'Done', 
              onPress: () => navigation.popToTop()
            }
          ]
        );
      }, 2500);
    } else {
      Alert.alert('Error', result.error);
    }
    setSending(false);
  };

  const renderCreatorSelection = () => (
    <View style={styles.creatorSelection}>
      <Text style={styles.sectionTitle}>Select Creator</Text>
      
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for creator..."
          placeholderTextColor={COLORS.textMuted}
          value={creatorSearch}
          onChangeText={setCreatorSearch}
        />
        {isSearching && <ActivityIndicator size="small" color={COLORS.primary} />}
      </View>

      {searchResults.length > 0 ? (
        <View style={styles.resultsContainer}>
          {searchResults.map(user => (
            <TouchableOpacity
              key={user.id}
              style={styles.userItem}
              onPress={() => handleSelectCreator(user)}
            >
              <Image
                source={{ uri: user.avatar || 'https://via.placeholder.com/50' }}
                style={styles.userAvatar}
              />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userUsername}>@{user.username}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : creatorSearch.length >= 2 && !isSearching ? (
        <Text style={styles.noResults}>No creators found</Text>
      ) : null}
    </View>
  );

  const renderGiftSelection = () => (
    <View style={styles.giftSelection}>
      <Text style={styles.sectionTitle}>Select Gift</Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {gifts.map(gift => (
          <TouchableOpacity
            key={gift._id}
            style={[
              styles.giftItem,
              selectedGift?._id === gift.id && styles.giftItemSelected,
              gift.price > balance && styles.giftItemDisabled,
            ]}
            onPress={() => handleSelectGift(gift)}
            disabled={gift.price > balance}
          >
            <Image source={{ uri: gift.imageUrl }} style={styles.giftItemImage} />
            <Text style={styles.giftItemName}>{gift.name}</Text>
            <Text style={styles.giftItemPrice}>{gift.price} ETB</Text>
            {(gift.price * quantity) > balance && (
              <View style={styles.insufficientBadge}>
                <Text style={styles.insufficientText}>Insufficient</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderSendForm = () => (
    <View style={styles.sendForm}>
      {/* Selected Creator */}
      <View style={styles.selectedCreator}>
        <Text style={styles.label}>Sending to</Text>
        <TouchableOpacity
          style={styles.creatorCard}
          onPress={() => setStep('select')}
        >
          <Image
            source={{ uri: creator?.avatar || 'https://via.placeholder.com/50' }}
            style={styles.creatorAvatar}
          />
          <View style={styles.creatorInfo}>
            <Text style={styles.creatorName}>{creator?.name}</Text>
            <Text style={styles.creatorUsername}>@{creator?.username}</Text>
          </View>
          <Icon name="chevron-right" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Selected Gift */}
      <View style={styles.selectedGift}>
        <Text style={styles.label}>Selected Gift</Text>
        <TouchableOpacity
          style={styles.giftCard}
          onPress={() => setStep('select')}
        >
          <Image
            source={{ uri: selectedGift?.imageUrl }}
            style={styles.giftCardImage}
          />
          <View style={styles.giftCardInfo}>
            <Text style={styles.giftCardName}>{selectedGift?.name}</Text>
            <Text style={styles.giftCardPrice}>{selectedGift?.price} ETB each</Text>
            {selectedGift?.description && (
              <Text style={styles.giftCardDescription} numberOfLines={2}>
                {selectedGift.description}
              </Text>
            )}
          </View>
          <Icon name="chevron-right" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Quantity Selector */}
      <View style={styles.quantitySection}>
        <Text style={styles.label}>Quantity</Text>
        <View style={styles.quantitySelector}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Icon name="minus" size={20} color={COLORS.text} />
          </TouchableOpacity>
          
          <Text style={styles.quantityText}>{quantity}</Text>
          
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(quantity + 1)}
          >
            <Icon name="plus" size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Message Input */}
      <View style={styles.messageSection}>
        <Text style={styles.label}>Message (Optional)</Text>
        <TextInput
          style={styles.messageInput}
          placeholder="Say something nice..."
          placeholderTextColor={COLORS.textMuted}
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={100}
        />
        <Text style={styles.charCount}>{message.length}/100</Text>
      </View>

      {/* Privacy Option */}
      <TouchableOpacity
        style={styles.privacyOption}
        onPress={() => setIsPublic(!isPublic)}
      >
        <Icon
          name={isPublic ? 'globe' : 'lock'}
          size={20}
          color={isPublic ? COLORS.primary : COLORS.textSecondary}
        />
        <Text style={styles.privacyText}>
          {isPublic ? 'Public - Everyone can see this gift' : 'Private - Only you and the creator can see this gift'}
        </Text>
      </TouchableOpacity>

      {/* Total and Send */}
      <View style={styles.totalSection}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal</Text>
          <Text style={styles.totalValue}>ETB {(selectedGift?.price * quantity).toFixed(2)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Fee</Text>
          <Text style={styles.totalValue}>ETB 0.00</Text>
        </View>
        <View style={[styles.totalRow, styles.grandTotal]}>
          <Text style={styles.grandTotalLabel}>Total</Text>
          <Text style={styles.grandTotalValue}>
            ETB {(selectedGift?.price * quantity).toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Send Button */}
      <TouchableOpacity
        style={[
          styles.sendButton,
          (!selectedGift || !creator || sending) && styles.sendButtonDisabled,
        ]}
        onPress={handleSendGift}
        disabled={!selectedGift || !creator || sending}
      >
        {sending ? (
          <ActivityIndicator size="small" color={COLORS.text} />
        ) : (
          <>
            <Icon name="gift" size={20} color={COLORS.text} />
            <Text style={styles.sendButtonText}>
              Send Gift (ETB {(selectedGift?.price * quantity).toFixed(2)})
            </Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => step === 'send' && initialGift ? setStep('select') : navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {step === 'select' ? 'Select Recipient' : 'Send Gift'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {step === 'select' && !creator && renderCreatorSelection()}
        {step === 'select' && creator && renderGiftSelection()}
        {step === 'send' && selectedGift && creator && renderSendForm()}
      </ScrollView>

      {/* Gift Animation */}
      {showAnimation && selectedGift && (
        <GiftAnimation
          gift={selectedGift}
          visible={showAnimation}
          quantity={quantity}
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
  creatorSelection: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    paddingVertical: SPACING.sm,
    marginLeft: SPACING.sm,
  },
  resultsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: SPACING.md,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  userUsername: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  noResults: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  giftSelection: {
    padding: SPACING.lg,
  },
  giftItem: {
    alignItems: 'center',
    marginRight: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    width: 120,
  },
  giftItemSelected: {
    borderColor: COLORS.primary,
  },
  giftItemDisabled: {
    opacity: 0.5,
  },
  giftItemImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: SPACING.sm,
  },
  giftItemName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  giftItemPrice: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
  },
  insufficientBadge: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 8,
  },
  insufficientText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
  },
  sendForm: {
    padding: SPACING.lg,
  },
  selectedCreator: {
    marginBottom: SPACING.xl,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  creatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  creatorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: SPACING.md,
  },
  creatorInfo: {
    flex: 1,
  },
  creatorName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  creatorUsername: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  selectedGift: {
    marginBottom: SPACING.xl,
  },
  giftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  giftCardImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: SPACING.md,
  },
  giftCardInfo: {
    flex: 1,
  },
  giftCardName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  giftCardPrice: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  giftCardDescription: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  quantitySection: {
    marginBottom: SPACING.xl,
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quantityText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'center',
  },
  messageSection: {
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
  privacyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },
  privacyText: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  totalSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  totalLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  totalValue: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  grandTotal: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  grandTotalLabel: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
  grandTotalValue: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    gap: SPACING.sm,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default GiftSendScreen;