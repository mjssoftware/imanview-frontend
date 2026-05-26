import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useWallet } from '../../context/WalletContext';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const WithdrawScreen = ({ navigation }) => {
  const [step, setStep] = useState('amount'); // amount, method, confirm, processing
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [accountDetails, setAccountDetails] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [saveAsDefault, setSaveAsDefault] = useState(false);
  const [withdrawalMethods, setWithdrawalMethods] = useState([]);

  const { balance, requestWithdrawal, loadWithdrawalMethods } = useWallet();
  const { user } = useAuth();

  const minWithdrawal = 10;
  const maxWithdrawal = 10000;

  useEffect(() => {
    loadMethods();
  }, []);

  const loadMethods = async () => {
    const methods = await loadWithdrawalMethods();
    setWithdrawalMethods(methods);
  };

  const predefinedAmounts = [25, 50, 100, 200, 500, 1000];

  const handleAmountSelect = (value) => {
    setAmount(value.toString());
  };

  const validateAmount = () => {
    const numAmount = parseFloat(amount);
    
    if (isNaN(numAmount) || numAmount < minWithdrawal) {
      Alert.alert('Error', `Minimum withdrawal amount is $${minWithdrawal}`);
      return false;
    }
    
    if (numAmount > maxWithdrawal) {
      Alert.alert('Error', `Maximum withdrawal amount is $${maxWithdrawal}`);
      return false;
    }
    
    if (numAmount > balance) {
      Alert.alert('Error', 'Insufficient balance');
      return false;
    }
    
    return true;
  };

  const handleNext = () => {
    if (step === 'amount') {
      if (validateAmount()) {
        setStep('method');
      }
    } else if (step === 'method') {
      if (selectedMethod) {
        setStep('confirm');
      } else {
        Alert.alert('Error', 'Please select a withdrawal method');
      }
    }
  };

  const handleBack = () => {
    if (step === 'method') {
      setStep('amount');
    } else if (step === 'confirm') {
      setStep('method');
    } else {
      navigation.goBack();
    }
  };

  const handleWithdraw = async () => {
    setIsLoading(true);
    setStep('processing');

    const result = await requestWithdrawal(
      parseFloat(amount),
      selectedMethod.id,
      {
        ...accountDetails,
        saveAsDefault,
      }
    );

    if (result.success) {
      // Success - show completion
      setTimeout(() => {
        navigation.replace('WithdrawComplete', {
          amount: parseFloat(amount),
          method: selectedMethod.name,
          transactionId: result.data.transactionId,
        });
      }, 2000);
    } else {
      Alert.alert('Error', result.error);
      setStep('confirm');
      setIsLoading(false);
    }
  };

  const renderAmountStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.sectionTitle}>Enter Amount to Withdraw</Text>
      
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
      </View>

      <View style={styles.amountInputContainer}>
        <Text style={styles.currencySymbol}>$</Text>
        <TextInput
          style={styles.amountInput}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          placeholder="0.00"
          placeholderTextColor={COLORS.textMuted}
          autoFocus
        />
      </View>

      <View style={styles.amountGrid}>
        {predefinedAmounts.map((value) => (
          <TouchableOpacity
            key={value}
            style={[
              styles.amountButton,
              parseFloat(amount) === value && styles.amountButtonActive,
              value > balance && styles.amountButtonDisabled,
            ]}
            onPress={() => handleAmountSelect(value)}
            disabled={value > balance}
          >
            <Text
              style={[
                styles.amountButtonText,
                parseFloat(amount) === value && styles.amountButtonTextActive,
                value > balance && styles.amountButtonTextDisabled,
              ]}
            >
              ${value}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.infoBox}>
        <Icon name="info" size={20} color={COLORS.primary} />
        <View style={styles.infoTextContainer}>
          <Text style={styles.infoTitle}>Withdrawal Information</Text>
          <Text style={styles.infoText}>• Minimum withdrawal: ${minWithdrawal}</Text>
          <Text style={styles.infoText}>• Maximum withdrawal: ${maxWithdrawal}</Text>
          <Text style={styles.infoText}>• Processing time: 1-3 business days</Text>
          <Text style={styles.infoText}>• No fees for withdrawals</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.nextButton,
          (!amount || parseFloat(amount) < minWithdrawal) && styles.nextButtonDisabled,
        ]}
        onPress={handleNext}
        disabled={!amount || parseFloat(amount) < minWithdrawal}
      >
        <Text style={styles.nextButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMethodStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.sectionTitle}>Select Withdrawal Method</Text>

      {withdrawalMethods.map((method) => (
        <TouchableOpacity
          key={method.id}
          style={[
            styles.methodCard,
            selectedMethod?.id === method.id && styles.methodCardActive,
          ]}
          onPress={() => {
            setSelectedMethod(method);
            setAccountDetails({});
          }}
        >
          <View style={styles.methodHeader}>
            <View style={[styles.methodIcon, { backgroundColor: method.color }]}>
              <Icon name={method.icon} size={24} color={COLORS.text} />
            </View>
            <View style={styles.methodInfo}>
              <Text style={styles.methodName}>{method.name}</Text>
              <Text style={styles.methodDescription}>{method.description}</Text>
            </View>
            {selectedMethod?.id === method.id && (
              <Icon name="check-circle" size={24} color={COLORS.primary} />
            )}
          </View>

          {method.fee > 0 && (
            <View style={styles.methodFee}>
              <Text style={styles.feeText}>Fee: ${method.fee}</Text>
            </View>
          )}

          {method.processingTime && (
            <View style={styles.methodProcessing}>
              <Icon name="clock" size={14} color={COLORS.textSecondary} />
              <Text style={styles.processingText}>{method.processingTime}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
        <Text style={styles.nextButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderConfirmStep = () => {
    const totalAmount = parseFloat(amount);
    const fee = selectedMethod?.fee || 0;
    const netAmount = totalAmount - fee;

    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.stepContainer}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Confirm Withdrawal</Text>

          {/* Summary Card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Withdrawal Amount</Text>
              <Text style={styles.summaryValue}>${totalAmount.toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Fee</Text>
              <Text style={styles.summaryValueFee}>${fee.toFixed(2)}</Text>
            </View>
            
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>You'll Receive</Text>
              <Text style={styles.totalValue}>${netAmount.toFixed(2)}</Text>
            </View>
          </View>

          {/* Method Details */}
          <View style={styles.methodDetailsCard}>
            <Text style={styles.detailsTitle}>Withdrawal Method</Text>
            
            <View style={styles.detailsRow}>
              <Icon name={selectedMethod.icon} size={20} color={COLORS.primary} />
              <Text style={styles.detailsText}>{selectedMethod.name}</Text>
            </View>

            {/* Dynamic fields based on method type */}
            {selectedMethod.type === 'bank' && (
              <View style={styles.accountFields}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Account Holder Name</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={accountDetails.holderName}
                    onChangeText={(text) => setAccountDetails({ ...accountDetails, holderName: text })}
                    placeholder="Enter account holder name"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Account Number</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={accountDetails.accountNumber}
                    onChangeText={(text) => setAccountDetails({ ...accountDetails, accountNumber: text })}
                    placeholder="Enter account number"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.fieldRow}>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={styles.fieldLabel}>Routing Number</Text>
                    <TextInput
                      style={styles.fieldInput}
                      value={accountDetails.routingNumber}
                      onChangeText={(text) => setAccountDetails({ ...accountDetails, routingNumber: text })}
                      placeholder="Routing #"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="numeric"
                    />
                  </View>

                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={styles.fieldLabel}>Account Type</Text>
                    <View style={styles.accountTypeSelector}>
                      <TouchableOpacity
                        style={[
                          styles.typeButton,
                          accountDetails.accountType === 'checking' && styles.typeButtonActive,
                        ]}
                        onPress={() => setAccountDetails({ ...accountDetails, accountType: 'checking' })}
                      >
                        <Text
                          style={[
                            styles.typeButtonText,
                            accountDetails.accountType === 'checking' && styles.typeButtonTextActive,
                          ]}
                        >
                          Checking
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.typeButton,
                          accountDetails.accountType === 'savings' && styles.typeButtonActive,
                        ]}
                        onPress={() => setAccountDetails({ ...accountDetails, accountType: 'savings' })}
                      >
                        <Text
                          style={[
                            styles.typeButtonText,
                            accountDetails.accountType === 'savings' && styles.typeButtonTextActive,
                          ]}
                        >
                          Savings
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {selectedMethod.type === 'paypal' && (
              <View style={styles.accountFields}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>PayPal Email</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={accountDetails.email}
                    onChangeText={(text) => setAccountDetails({ ...accountDetails, email: text })}
                    placeholder="Enter your PayPal email"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>
            )}

            {selectedMethod.type === 'crypto' && (
              <View style={styles.accountFields}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Wallet Address</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={accountDetails.walletAddress}
                    onChangeText={(text) => setAccountDetails({ ...accountDetails, walletAddress: text })}
                    placeholder="Enter wallet address"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Network</Text>
                  <View style={styles.networkSelector}>
                    {['BTC', 'ETH', 'USDT'].map(network => (
                      <TouchableOpacity
                        key={network}
                        style={[
                          styles.networkButton,
                          accountDetails.network === network && styles.networkButtonActive,
                        ]}
                        onPress={() => setAccountDetails({ ...accountDetails, network })}
                      >
                        <Text
                          style={[
                            styles.networkButtonText,
                            accountDetails.network === network && styles.networkButtonTextActive,
                          ]}
                        >
                          {network}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* Save as Default */}
          <TouchableOpacity
            style={styles.defaultOption}
            onPress={() => setSaveAsDefault(!saveAsDefault)}
          >
            <Icon
              name={saveAsDefault ? 'check-square' : 'square'}
              size={24}
              color={saveAsDefault ? COLORS.primary : COLORS.textMuted}
            />
            <Text style={styles.defaultText}>Save as default withdrawal method</Text>
          </TouchableOpacity>

          {/* Confirm Button */}
          <TouchableOpacity
            style={[
              styles.confirmButton,
              (!accountDetailsFilled() || isLoading) && styles.confirmButtonDisabled,
            ]}
            onPress={handleWithdraw}
            disabled={!accountDetailsFilled() || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={COLORS.text} />
            ) : (
              <Text style={styles.confirmButtonText}>Confirm Withdrawal</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.securityNote}>
            <Icon name="lock" size={12} color={COLORS.textSecondary} />
            {' '}Your information is encrypted and secure
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  };

  const accountDetailsFilled = () => {
    if (!selectedMethod) return false;

    switch (selectedMethod.type) {
      case 'bank':
        return (
          accountDetails.holderName &&
          accountDetails.accountNumber &&
          accountDetails.routingNumber &&
          accountDetails.accountType
        );
      case 'paypal':
        return accountDetails.email;
      case 'crypto':
        return accountDetails.walletAddress && accountDetails.network;
      default:
        return true;
    }
  };

  const renderProcessingStep = () => (
    <View style={styles.processingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.processingTitle}>Processing Withdrawal</Text>
      <Text style={styles.processingText}>Please do not close the app</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Withdraw Funds</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Step Indicator */}
      <View style={styles.stepIndicator}>
        <View style={[styles.stepDot, step === 'amount' && styles.stepDotActive]}>
          <Text style={[styles.stepText, step === 'amount' && styles.stepTextActive]}>1</Text>
        </View>
        <View style={[styles.stepLine, step !== 'amount' && styles.stepLineActive]} />
        
        <View style={[styles.stepDot, step === 'method' && styles.stepDotActive]}>
          <Text style={[styles.stepText, step === 'method' && styles.stepTextActive]}>2</Text>
        </View>
        <View style={[styles.stepLine, (step === 'confirm' || step === 'processing') && styles.stepLineActive]} />
        
        <View style={[styles.stepDot, (step === 'confirm' || step === 'processing') && styles.stepDotActive]}>
          <Text style={[styles.stepText, (step === 'confirm' || step === 'processing') && styles.stepTextActive]}>3</Text>
        </View>
      </View>

      {/* Step Labels */}
      <View style={styles.stepLabels}>
        <Text style={[styles.stepLabel, step === 'amount' && styles.stepLabelActive]}>Amount</Text>
        <Text style={[styles.stepLabel, step === 'method' && styles.stepLabelActive]}>Method</Text>
        <Text style={[styles.stepLabel, (step === 'confirm' || step === 'processing') && styles.stepLabelActive]}>Confirm</Text>
      </View>

      {/* Content */}
      {step === 'amount' && renderAmountStep()}
      {step === 'method' && renderMethodStep()}
      {step === 'confirm' && renderConfirmStep()}
      {step === 'processing' && renderProcessingStep()}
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
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.xl,
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  stepText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  stepTextActive: {
    color: COLORS.text,
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.xs,
  },
  stepLineActive: {
    backgroundColor: COLORS.primary,
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  stepLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  stepLabelActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  stepContainer: {
    flex: 1,
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  balanceCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  balanceLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  balanceAmount: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  currencySymbol: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    color: COLORS.text,
    paddingLeft: SPACING.lg,
  },
  amountInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    padding: SPACING.lg,
  },
  amountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  amountButton: {
    width: '31%',
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  amountButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  amountButtonDisabled: {
    opacity: 0.5,
  },
  amountButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  amountButtonTextActive: {
    color: COLORS.text,
  },
  amountButtonTextDisabled: {
    color: COLORS.textMuted,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  infoText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    lineHeight: 20,
  },
  nextButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  methodCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  methodCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceLight,
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  methodIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  methodDescription: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  methodFee: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  feeText: {
    color: COLORS.warning,
    fontSize: FONTS.sizes.sm,
  },
  methodProcessing: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    gap: SPACING.xs,
  },
  processingText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  summaryValueFee: {
    color: COLORS.warning,
    fontSize: FONTS.sizes.md,
  },
  totalRow: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
  totalValue: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
  },
  methodDetailsCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailsTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  detailsText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  accountFields: {
    gap: SPACING.md,
  },
  field: {
    marginBottom: SPACING.md,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  fieldLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.xs,
  },
  fieldInput: {
    backgroundColor: COLORS.background,
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  accountTypeSelector: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  typeButton: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  typeButtonTextActive: {
    color: COLORS.text,
  },
  networkSelector: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  networkButton: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  networkButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  networkButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
  },
  networkButtonTextActive: {
    color: COLORS.text,
  },
  defaultOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },
  defaultText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  securityNote: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    textAlign: 'center',
  },
  processingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  processingTitle: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  processingText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
});

export default WithdrawScreen;