import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import AuthInput from '../../components/AuthInput';
import AuthButton from '../../components/AuthButton';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';
import Icon from 'react-native-vector-icons/Feather';

const ResetPasswordScreen = ({ navigation, route }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  
  const { resetPassword } = useAuth();
  const { token } = route.params || {}; // Get token from navigation params
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const strengthAnim = useRef(new Animated.Value(0)).current;
  const checkmarkAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    calculatePasswordStrength(password);
  }, [password]);

  const calculatePasswordStrength = (pass) => {
    let strength = 0;
    
    if (pass.length >= 6) strength += 25;
    if (pass.length >= 8) strength += 25;
    if (/[A-Z]/.test(pass)) strength += 25;
    if (/[0-9]/.test(pass)) strength += 25;
    if (/[^A-Za-z0-9]/.test(pass)) strength += 25;
    
    // Cap at 100
    strength = Math.min(strength, 100);
    setPasswordStrength(strength);
    
    // Animate strength bar
    Animated.timing(strengthAnim, {
      toValue: strength,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const getStrengthColor = () => {
    if (passwordStrength < 25) return COLORS.error;
    if (passwordStrength < 50) return COLORS.warning;
    if (passwordStrength < 75) return '#FFA500'; // Orange
    return COLORS.success;
  };

  const getStrengthText = () => {
    if (passwordStrength < 25) return 'Very Weak';
    if (passwordStrength < 50) return 'Weak';
    if (passwordStrength < 75) return 'Medium';
    if (passwordStrength < 100) return 'Strong';
    return 'Very Strong';
  };

  const validateForm = () => {
    const newErrors = {};

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    const result = await resetPassword(token, password);
    
    if (result.success) {
      setIsSuccess(true);
      
      // Animate checkmark
      Animated.sequence([
        Animated.timing(checkmarkAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.delay(1500),
      ]).start(() => {
        navigation.navigate('Login');
      });
    } else {
      Alert.alert('Error', result.error || 'Failed to reset password');
    }
    setIsLoading(false);
  };

  if (isSuccess) {
    return (
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.successContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: slideAnim.interpolate({
                inputRange: [0, 30],
                outputRange: [1, 0.8]
              }) }],
            },
          ]}
        >
          <View style={styles.successIconWrapper}>
            <Animated.View
              style={[
                styles.successCircle,
                {
                  transform: [
                    {
                      scale: checkmarkAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                      }),
                    },
                  ],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.checkmarkContainer,
                {
                  opacity: checkmarkAnim,
                  transform: [
                    {
                      scale: checkmarkAnim,
                    },
                  ],
                },
              ]}
            >
              <Icon name="check" size={60} color={COLORS.success} />
            </Animated.View>
          </View>

          <Text style={styles.successTitle}>Password Reset! 🎉</Text>
          
          <Text style={styles.successMessage}>
            Your password has been successfully reset. You can now log in with your new password.
          </Text>

          <View style={styles.successButtons}>
            <AuthButton
              title="Go to Login"
              onPress={() => navigation.navigate('Login')}
              icon={<Icon name="log-in" size={20} color={COLORS.text} />}
            />
          </View>

          <Text style={styles.redirectText}>
            Redirecting in a few seconds...
          </Text>
        </Animated.View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>

        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.lockIconContainer}>
            <View style={styles.lockIconBackground}>
              <Icon name="lock" size={40} color={COLORS.primary} />
            </View>
          </View>
          
          <Text style={styles.title}>Create New Password 🔒</Text>
          <Text style={styles.subtitle}>
            Your new password must be different from previously used passwords.
          </Text>
        </Animated.View>

        {/* Form */}
        <Animated.View
          style={[
            styles.form,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Password Input */}
          <View style={styles.inputContainer}>
            <AuthInput
              icon="lock"
              placeholder="New Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors({ ...errors, password: null });
              }}
              secureTextEntry
              error={errors.password}
            />
          </View>

          {/* Password Strength Meter */}
          {password.length > 0 && (
            <Animated.View 
              style={[
                styles.strengthContainer,
                {
                  opacity: fadeAnim,
                }
              ]}
            >
              <View style={styles.strengthHeader}>
                <Text style={styles.strengthLabel}>Password Strength:</Text>
                <Text style={[styles.strengthValue, { color: getStrengthColor() }]}>
                  {getStrengthText()}
                </Text>
              </View>
              
              <View style={styles.strengthBarContainer}>
                <View style={styles.strengthBarBackground}>
                  <Animated.View
                    style={[
                      styles.strengthBarFill,
                      {
                        width: strengthAnim.interpolate({
                          inputRange: [0, 100],
                          outputRange: ['0%', '100%'],
                        }),
                        backgroundColor: getStrengthColor(),
                      },
                    ]}
                  />
                </View>
              </View>
            </Animated.View>
          )}

          {/* Confirm Password Input */}
          <View style={styles.inputContainer}>
            <AuthInput
              icon="lock"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null });
              }}
              secureTextEntry
              error={errors.confirmPassword}
            />
          </View>

          {/* Password Requirements */}
          <View style={styles.requirementsContainer}>
            <Text style={styles.requirementsTitle}>Password must contain:</Text>
            
            <View style={styles.requirementItem}>
              <Icon 
                name={password.length >= 6 ? 'check-circle' : 'circle'} 
                size={18} 
                color={password.length >= 6 ? COLORS.success : COLORS.textMuted} 
              />
              <Text style={[styles.requirementText, password.length >= 6 && styles.requirementMet]}>
                At least 6 characters
              </Text>
            </View>

            <View style={styles.requirementItem}>
              <Icon 
                name={/[A-Z]/.test(password) ? 'check-circle' : 'circle'} 
                size={18} 
                color={/[A-Z]/.test(password) ? COLORS.success : COLORS.textMuted} 
              />
              <Text style={[styles.requirementText, /[A-Z]/.test(password) && styles.requirementMet]}>
                One uppercase letter
              </Text>
            </View>

            <View style={styles.requirementItem}>
              <Icon 
                name={/[0-9]/.test(password) ? 'check-circle' : 'circle'} 
                size={18} 
                color={/[0-9]/.test(password) ? COLORS.success : COLORS.textMuted} 
              />
              <Text style={[styles.requirementText, /[0-9]/.test(password) && styles.requirementMet]}>
                One number
              </Text>
            </View>

            <View style={styles.requirementItem}>
              <Icon 
                name={/[^A-Za-z0-9]/.test(password) ? 'check-circle' : 'circle'} 
                size={18} 
                color={/[^A-Za-z0-9]/.test(password) ? COLORS.success : COLORS.textMuted} 
              />
              <Text style={[styles.requirementText, /[^A-Za-z0-9]/.test(password) && styles.requirementMet]}>
                One special character
              </Text>
            </View>

            <View style={styles.requirementItem}>
              <Icon 
                name={password === confirmPassword && password ? 'check-circle' : 'circle'} 
                size={18} 
                color={password === confirmPassword && password ? COLORS.success : COLORS.textMuted} 
              />
              <Text style={[styles.requirementText, password === confirmPassword && password && styles.requirementMet]}>
                Passwords match
              </Text>
            </View>
          </View>

          {/* Tips Section */}
          <View style={styles.tipsCard}>
            <Icon name="info" size={20} color={COLORS.primary} />
            <Text style={styles.tipsText}>
              Use a strong password that you don't use for other websites
            </Text>
          </View>

          {/* Submit Button */}
          <View style={styles.buttonWrapper}>
            <AuthButton
              title="Reset Password"
              onPress={handleResetPassword}
              loading={isLoading}
              disabled={!password || !confirmPassword || password !== confirmPassword || password.length < 6}
              icon={<Icon name="check-circle" size={20} color={COLORS.text} />}
            />
          </View>
        </Animated.View>

        {/* Footer */}
        <Animated.View
          style={[
            styles.footer,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate('Login')}
          >
            <Icon name="arrow-left" size={16} color={COLORS.primary} />
            <Text style={styles.loginText}>Back to Login</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl * 2,
    paddingBottom: SPACING.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  lockIconContainer: {
    marginBottom: SPACING.lg,
  },
  lockIconBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: SPACING.md,
  },
  form: {
    marginBottom: SPACING.xl,
  },
  inputContainer: {
    marginBottom: SPACING.md,
  },
  strengthContainer: {
    marginBottom: SPACING.lg,
  },
  strengthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  strengthLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  strengthValue: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  strengthBarContainer: {
    marginTop: SPACING.xs,
  },
  strengthBarBackground: {
    height: 6,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  strengthBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  requirementsContainer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  requirementsTitle: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  requirementText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  requirementMet: {
    color: COLORS.text,
  },
  tipsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(138, 43, 226, 0.1)',
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(138, 43, 226, 0.3)',
  },
  tipsText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.sm,
    flex: 1,
    lineHeight: 18,
  },
  buttonWrapper: {
    marginTop: SPACING.md,
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  loginLink: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  loginText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    marginLeft: SPACING.xs,
  },
  // Success state styles
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  successIconWrapper: {
    marginBottom: SPACING.xl,
    position: 'relative',
  },
  successCircle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    top: -30,
    left: -30,
  },
  checkmarkContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
    borderWidth: 2,
    borderColor: COLORS.success,
  },
  successTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 22,
  },
  successButtons: {
    width: '100%',
    marginBottom: SPACING.lg,
  },
  redirectText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.md,
  },
});

export default ResetPasswordScreen;