import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { usePremium } from '../../context/PremiumContext';
import SubscriptionTierCard from './components/SubscriptionTierCard';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';

const SubscriptionManagerScreen = ({ navigation }) => {
  const [showAddTier, setShowAddTier] = useState(false);
  const [editingTier, setEditingTier] = useState(null);
  const [newTier, setNewTier] = useState({
    name: '',
    price: '',
    benefits: [''],
    color: COLORS.primary,
    isPopular: false,
  });

  const { subscriptionTiers, updateTiers, subscribers } = usePremium();

  const handleAddBenefit = () => {
    setNewTier(prev => ({
      ...prev,
      benefits: [...prev.benefits, ''],
    }));
  };

  const handleBenefitChange = (text, index) => {
    const updatedBenefits = [...newTier.benefits];
    updatedBenefits[index] = text;
    setNewTier(prev => ({
      ...prev,
      benefits: updatedBenefits,
    }));
  };

  const handleRemoveBenefit = (index) => {
    const updatedBenefits = newTier.benefits.filter((_, i) => i !== index);
    setNewTier(prev => ({
      ...prev,
      benefits: updatedBenefits,
    }));
  };

  const handleSaveTier = async () => {
    if (!newTier.name || !newTier.price) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const validBenefits = newTier.benefits.filter(b => b.trim() !== '');
    if (validBenefits.length === 0) {
      Alert.alert('Error', 'Please add at least one benefit');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    const tierData = {
      ...newTier,
      benefits: validBenefits,
      price: parseFloat(newTier.price),
    };

    if (editingTier) {
      await updateTiers(prev => 
        prev.map(t => t.id === editingTier.id ? { ...t, ...tierData } : t)
      );
    } else {
      await updateTiers(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          ...tierData,
          subscribers: 0,
        },
      ]);
    }

    setShowAddTier(false);
    setEditingTier(null);
    setNewTier({
      name: '',
      price: '',
      benefits: [''],
      color: COLORS.primary,
      isPopular: false,
    });
  };

  const handleEditTier = (tier) => {
    setEditingTier(tier);
    setNewTier({
      name: tier.name,
      price: tier.price.toString(),
      benefits: tier.benefits,
      color: tier.color,
      isPopular: tier.isPopular || false,
    });
    setShowAddTier(true);
  };

  const handleDeleteTier = (tierId) => {
    Alert.alert(
      'Delete Tier',
      'Are you sure you want to delete this subscription tier?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await updateTiers(prev => prev.filter(t => t.id !== tierId));
          },
          style: 'destructive',
        },
      ]
    );
  };

  const renderHeader = () => (
    <LinearGradient
      colors={[COLORS.primary + '20', COLORS.background]}
      style={styles.header}
    >
      <View style={styles.headerTop}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscription Manager</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddTier(true)}
        >
          <Icon name="plus" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Summary Stats */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total Subscribers</Text>
          <Text style={styles.summaryValue}>{subscribers?.total || 245}</Text>
          <Text style={styles.summaryChange}>+12 this week</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Monthly Revenue</Text>
          <Text style={styles.summaryValue}>${subscribers?.revenue || '1,245'}</Text>
          <Text style={styles.summaryChange}>+8.3%</Text>
        </View>
      </View>
    </LinearGradient>
  );

  const renderSubscribersList = () => (
    <View style={styles.subscribersCard}>
      <View style={styles.subscribersHeader}>
        <Text style={styles.subscribersTitle}>Recent Subscribers</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={subscribers?.recent || [
          { id: '1', name: 'John Doe', tier: 'Premium', date: '2 min ago' },
          { id: '2', name: 'Jane Smith', tier: 'Pro', date: '1 hour ago' },
          { id: '3', name: 'Mike Johnson', tier: 'Premium', date: '3 hours ago' },
        ]}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.subscriberItem}>
            <View style={styles.subscriberAvatar}>
              <Text style={styles.subscriberInitial}>
                {item.name.charAt(0)}
              </Text>
            </View>
            <View style={styles.subscriberInfo}>
              <Text style={styles.subscriberName}>{item.name}</Text>
              <Text style={styles.subscriberMeta}>
                {item.tier} • {item.date}
              </Text>
            </View>
          </View>
        )}
        scrollEnabled={false}
      />
    </View>
  );

  const renderAddTierModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>
            {editingTier ? 'Edit Tier' : 'Create New Tier'}
          </Text>
          <TouchableOpacity onPress={() => {
            setShowAddTier(false);
            setEditingTier(null);
            setNewTier({
              name: '',
              price: '',
              benefits: [''],
              color: COLORS.primary,
              isPopular: false,
            });
          }}>
            <Icon name="x" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalBody}>
          <Text style={styles.modalLabel}>Tier Name *</Text>
          <TextInput
            style={styles.modalInput}
            value={newTier.name}
            onChangeText={text => setNewTier(prev => ({ ...prev, name: text }))}
            placeholder="e.g., Premium, Pro, VIP"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.modalLabel}>Monthly Price ($) *</Text>
          <TextInput
            style={styles.modalInput}
            value={newTier.price}
            onChangeText={text => setNewTier(prev => ({ ...prev, price: text }))}
            placeholder="9.99"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
          />

          <Text style={styles.modalLabel}>Benefits *</Text>
          {newTier.benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitRow}>
              <TextInput
                style={[styles.modalInput, styles.benefitInput]}
                value={benefit}
                onChangeText={text => handleBenefitChange(text, index)}
                placeholder={`Benefit ${index + 1}`}
                placeholderTextColor={COLORS.textMuted}
              />
              {newTier.benefits.length > 1 && (
                <TouchableOpacity
                  style={styles.removeBenefit}
                  onPress={() => handleRemoveBenefit(index)}
                >
                  <Icon name="x" size={20} color={COLORS.error} />
                </TouchableOpacity>
              )}
            </View>
          ))}

          <TouchableOpacity style={styles.addBenefit} onPress={handleAddBenefit}>
            <Icon name="plus" size={20} color={COLORS.primary} />
            <Text style={styles.addBenefitText}>Add Another Benefit</Text>
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Mark as Popular</Text>
            <Switch
              value={newTier.isPopular}
              onValueChange={value => setNewTier(prev => ({ ...prev, isPopular: value }))}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.text}
            />
          </View>

          <Text style={styles.modalLabel}>Accent Color</Text>
          <View style={styles.colorPicker}>
            {[COLORS.primary, '#4CAF50', '#FF6B6B', '#FFC107', '#2196F3'].map(color => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  newTier.color === color && styles.colorOptionSelected,
                ]}
                onPress={() => setNewTier(prev => ({ ...prev, color }))}
              />
            ))}
          </View>
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity
            style={styles.modalCancelButton}
            onPress={() => setShowAddTier(false)}
          >
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalSaveButton}
            onPress={handleSaveTier}
          >
            <LinearGradient
              colors={[COLORS.primary, COLORS.primary + 'cc']}
              style={styles.modalSaveGradient}
            >
              <Text style={styles.modalSaveText}>
                {editingTier ? 'Update' : 'Create'} Tier
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {renderHeader()}

        {/* Subscription Tiers */}
        <View style={styles.tiersSection}>
          <Text style={styles.sectionTitle}>Subscription Tiers</Text>
          {subscriptionTiers?.map(tier => (
            <SubscriptionTierCard
              key={tier.id}
              tier={tier}
              onEdit={() => handleEditTier(tier)}
              onDelete={() => handleDeleteTier(tier.id)}
            />
          )) || (
            // Default tiers if none exist
            <>
              <SubscriptionTierCard
                tier={{
                  id: '1',
                  name: 'Basic',
                  price: 4.99,
                  benefits: ['Ad-free experience', 'Basic badges', 'Early access'],
                  color: '#4CAF50',
                  subscribers: 120,
                }}
                onEdit={() => {}}
                onDelete={() => {}}
              />
              <SubscriptionTierCard
                tier={{
                  id: '2',
                  name: 'Premium',
                  price: 9.99,
                  benefits: ['All Basic benefits', 'Exclusive content', 'Priority support'],
                  color: COLORS.primary,
                  subscribers: 85,
                  isPopular: true,
                }}
                onEdit={() => {}}
                onDelete={() => {}}
              />
              <SubscriptionTierCard
                tier={{
                  id: '3',
                  name: 'VIP',
                  price: 19.99,
                  benefits: ['All Premium benefits', 'Direct messaging', 'Behind the scenes'],
                  color: '#FF6B6B',
                  subscribers: 40,
                }}
                onEdit={() => {}}
                onDelete={() => {}}
              />
            </>
          )}
        </View>

        {renderSubscribersList()}
      </ScrollView>

      {showAddTier && renderAddTierModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.md,
    ...SHADOWS.small,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginBottom: SPACING.xs,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  summaryChange: {
    color: COLORS.success,
    fontSize: FONTS.sizes.xs,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  tiersSection: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  subscribersCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    padding: SPACING.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subscribersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  subscribersTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  viewAllText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
  subscriberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  subscriberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  subscriberInitial: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  subscriberInfo: {
    flex: 1,
  },
  subscriberName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    marginBottom: SPACING.xs,
  },
  subscriberMeta: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.lg,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalBody: {
    marginBottom: SPACING.lg,
  },
  modalLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  benefitInput: {
    flex: 1,
  },
  removeBenefit: {
    padding: SPACING.sm,
  },
  addBenefit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  addBenefitText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  switchLabel: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  colorPicker: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: COLORS.text,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalCancelText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  modalSaveButton: {
    flex: 2,
  },
  modalSaveGradient: {
    paddingVertical: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalSaveText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});

export default SubscriptionManagerScreen;