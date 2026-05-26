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

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  
  const { forgotPassword } = useAuth();
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const emailIconAnim = useRef(new Animated.Value(0)).current;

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
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate email icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(emailIconAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(emailIconAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const validateEmail = () => {
    if (!email) {
      setError('Email is required');
      return false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async () => {
    if (!validateEmail()) return;

    setIsLoading(true);
    const result = await forgotPassword(email);
    
    if (result.success) {
      setIsSubmitted(true);
      // Animate success state
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Alert.alert('Error', result.error || 'Failed to send reset email');
    }
    setIsLoading(false);
  };

  const emailIconTranslateY = emailIconAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  if (isSubmitted) {
    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Success Animation */}
          <Animated.View
            style={[
              styles.successContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.successIconContainer}>
              <Animated.View
                style={[
                  styles.successIconBackground,
                  {
                    transform: [{ scale: scaleAnim }],
                  },
                ]}
              />
              <Icon name="check" size={60} color={COLORS.success} />
            </View>

            <Text style={styles.successTitle}>Email Sent! 📧</Text>
            
            <Text style={styles.successMessage}>
              We've sent a password reset link to:
            </Text>
            
            <View style={styles.emailContainer}>
              <Icon name="mail" size={20} color={COLORS.primary} />
              <Text style={styles.emailText}>{email}</Text>
            </View>

            <Text style={styles.instructionText}>
              Click the link in the email to reset your password. The link will expire in 1 hour.
            </Text>

            <View style={styles.warningContainer}>
              <Icon name="alert-circle" size={20} color={COLORS.warning} />
              <Text style={styles.warningText}>
                Didn't receive the email? Check your spam folder
              </Text>
            </View>

            <View style={styles.buttonGroup}>
              <AuthButton
                title="Open Email App"
                onPress={() => {
                  // You can implement deep linking to email app here
                  Alert.alert('Info', 'Please open your email app manually');
                }}
                icon={<Icon name="mail" size={20} color={COLORS.text} />}
              />

              <AuthButton
                title="Resend Email"
                variant="outline"
                onPress={handleSubmit}
                loading={isLoading}
                style={styles.resendButton}
              />

              <TouchableOpacity
                style={styles.backToLogin}
                onPress={() => navigation.navigate('Login')}
              >
                <Icon name="arrow-left" size={20} color={COLORS.primary} />
                <Text style={styles.backToLoginText}>Back to Login</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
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

        {/* Animated Illustration */}
        <Animated.View
          style={[
            styles.illustrationContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.emailIconContainer,
              {
                transform: [{ translateY: emailIconTranslateY }],
              },
            ]}
          >
            <View style={styles.emailIconBackground}>
              <Icon name="mail" size={50} color={COLORS.primary} />
            </View>
          </Animated.View>

          <View style={styles.decorationCircles}>
            <View style={[styles.circle, styles.circle1]} />
            <View style={[styles.circle, styles.circle2]} />
            <View style={[styles.circle, styles.circle3]} />
          </View>
        </Animated.View>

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
          <Text style={styles.title}>Forgot Password? 🔐</Text>
          <Text style={styles.subtitle}>
            Don't worry! It happens to the best of us. Enter your email and we'll send you a link to reset your password.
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
          <View style={styles.inputWrapper}>
            <AuthInput
              icon="mail"
              placeholder="Enter your email address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (error) setError('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              error={error}
            />
          </View>

          {/* Tips Section */}
          <View style={styles.tipsContainer}>
            <Text style={styles.tipsTitle}>📌 Quick Tips:</Text>
            
            <View style={styles.tipItem}>
              <View style={styles.tipDot} />
              <Text style={styles.tipText}>Use the email you registered with</Text>
            </View>
            
            <View style={styles.tipItem}>
              <View style={styles.tipDot} />
              <Text style={styles.tipText}>Check your spam folder if you don't see the email</Text>
            </View>
            
            <View style={styles.tipItem}>
              <View style={styles.tipDot} />
              <Text style={styles.tipText}>The reset link expires in 1 hour</Text>
            </View>
          </View>

          {/* Submit Button */}
          <View style={styles.buttonWrapper}>
            <AuthButton
              title="Send Reset Link"
              onPress={handleSubmit}
              loading={isLoading}
              icon={<Icon name="send" size={20} color={COLORS.text} />}
            />
          </View>

          {/* Alternative Options */}
          <View style={styles.alternativeContainer}>
            <TouchableOpacity
              style={styles.alternativeButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Icon name="arrow-left" size={16} color={COLORS.textSecondary} />
              <Text style={styles.alternativeText}>Back to Login</Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.alternativeButton}
              onPress={() => navigation.navigate('Register')}
            >
              <Icon name="user-plus" size={16} color={COLORS.textSecondary} />
              <Text style={styles.alternativeText}>Create New Account</Text>
            </TouchableOpacity>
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
          <Text style={styles.footerText}>
            Need help? {' '}
            <Text 
              style={styles.contactLink}
              onPress={() => Alert.alert('Contact Support', 'support@imanview.com')}
            >
              Contact Support
            </Text>
          </Text>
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
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    position: 'relative',
  },
  emailIconContainer: {
    marginBottom: SPACING.md,
  },
  emailIconBackground: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  decorationCircles: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    position: 'absolute',
    borderRadius: 100,
    opacity: 0.1,
  },
  circle1: {
    width: 150,
    height: 150,
    backgroundColor: COLORS.primary,
    top: -25,
  },
  circle2: {
    width: 120,
    height: 120,
    backgroundColor: COLORS.secondary,
    bottom: -20,
    right: -20,
  },
  circle3: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.primary,
    bottom: 10,
    left: -10,
  },
  header: {
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  form: {
    marginBottom: SPACING.xl,
  },
  inputWrapper: {
    marginBottom: SPACING.lg,
  },
  tipsContainer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tipsTitle: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  tipDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textMuted,
    marginRight: SPACING.sm,
  },
  tipText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    flex: 1,
  },
  buttonWrapper: {
    marginTop: SPACING.md,
  },
  alternativeContainer: {
    marginTop: SPACING.xl,
  },
  alternativeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
  },
  alternativeText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.xs,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    marginHorizontal: SPACING.md,
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  contactLink: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  // Success state styles
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  successIconContainer: {
    marginBottom: SPACING.xl,
    position: 'relative',
  },
  successIconBackground: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    top: -20,
    left: -20,
  },
  successTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  successMessage: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 25,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  emailText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    marginLeft: SPACING.sm,
  },
  instructionText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 22,
    paddingHorizontal: SPACING.lg,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
  },
  warningText: {
    color: COLORS.warning,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  buttonGroup: {
    width: '100%',
    gap: SPACING.md,
  },
  resendButton: {
    marginTop: SPACING.sm,
  },
  backToLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  backToLoginText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    marginLeft: SPACING.sm,
  },
});

export default ForgotPasswordScreen;