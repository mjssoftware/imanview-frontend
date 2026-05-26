import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING, SHADOWS } from '../../utils/theme';

const VerifyEmailScreen = ({ navigation, route }) => {
  const [verificationStatus, setVerificationStatus] = useState('verifying'); // verifying, success, error
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  
  const { verifyEmail } = useAuth();
  const { token, email } = route.params || {};
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Start verification if token exists
    if (token) {
      handleVerifyEmail();
    }

    // Start pulse animation for email icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Countdown timer for resend
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleVerifyEmail = async () => {
    try {
      const result = await verifyEmail(token);
      
      if (result.success) {
        setVerificationStatus('success');
        
        // Animate checkmark
        Animated.spring(checkmarkScale, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }).start();

        // Rotate animation for success
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();

        // Auto redirect after 3 seconds
        setTimeout(() => {
          navigation.navigate('Login');
        }, 3000);
      } else {
        setVerificationStatus('error');
      }
    } catch (error) {
      setVerificationStatus('error');
    }
  };

  const handleResendEmail = async () => {
    if (!canResend) return;
    
    // Call your resend verification email API
    // await authAPI.resendVerification(email);
    
    setCanResend(false);
    setCountdown(60);
    
    Alert.alert(
      'Email Sent',
      'A new verification link has been sent to your email.',
      [{ text: 'OK' }]
    );
  };

  const renderVerifying = () => (
    <View style={styles.statusContainer}>
      <Animated.View 
        style={[
          styles.iconContainer,
          {
            transform: [{ scale: pulseAnim }],
          }
        ]}
      >
        <View style={styles.iconBackground}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </Animated.View>

      <Text style={styles.statusTitle}>Verifying Your Email</Text>
      <Text style={styles.statusText}>
        Please wait while we verify your email address...
      </Text>

      <View style={styles.emailContainer}>
        <Icon name="mail" size={20} color={COLORS.primary} />
        <Text style={styles.emailText}>{email || 'your-email@example.com'}</Text>
      </View>

      <TouchableOpacity 
        style={styles.resendButton}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.resendButtonText}>Back to Login</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSuccess = () => (
    <View style={styles.statusContainer}>
      <Animated.View 
        style={[
          styles.iconContainer,
          {
            transform: [
              { scale: checkmarkScale },
              {
                rotate: rotateAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          }
        ]}
      >
        <View style={[styles.iconBackground, styles.successBackground]}>
          <Icon name="check" size={50} color={COLORS.success} />
        </View>
      </Animated.View>

      <Text style={styles.statusTitle}>Email Verified! 🎉</Text>
      <Text style={styles.statusText}>
        Your email has been successfully verified. You can now log in to your account.
      </Text>

      <View style={styles.successDetails}>
        <View style={styles.detailItem}>
          <Icon name="check-circle" size={20} color={COLORS.success} />
          <Text style={styles.detailText}>Account activated</Text>
        </View>
        <View style={styles.detailItem}>
          <Icon name="check-circle" size={20} color={COLORS.success} />
          <Text style={styles.detailText}>Full access granted</Text>
        </View>
        <View style={styles.detailItem}>
          <Icon name="check-circle" size={20} color={COLORS.success} />
          <Text style={styles.detailText}>Start exploring content</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.loginButton}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.loginButtonText}>Go to Login</Text>
      </TouchableOpacity>

      <Text style={styles.redirectText}>
        Redirecting in 3 seconds...
      </Text>
    </View>
  );

  const renderError = () => (
    <View style={styles.statusContainer}>
      <Animated.View 
        style={[
          styles.iconContainer,
          {
            transform: [{
              rotate: rotateAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '10deg'],
              }),
            }],
          }
        ]}
      >
        <View style={[styles.iconBackground, styles.errorBackground]}>
          <Icon name="alert-circle" size={50} color={COLORS.error} />
        </View>
      </Animated.View>

      <Text style={styles.statusTitle}>Verification Failed</Text>
      <Text style={styles.statusText}>
        We couldn't verify your email. The link may have expired or is invalid.
      </Text>

      <View style={styles.errorCard}>
        <Icon name="info" size={20} color={COLORS.warning} />
        <Text style={styles.errorCardText}>
          Verification links expire after 24 hours for security reasons.
        </Text>
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity 
          style={[styles.button, styles.resendPrimaryButton]}
          onPress={handleResendEmail}
          disabled={!canResend}
        >
          <Text style={styles.resendPrimaryButtonText}>
            {canResend ? 'Resend Email' : `Resend in ${countdown}s`}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.backButton]}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.backButtonText}>Back to Login</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.supportLink}
        onPress={() => Alert.alert('Contact Support', 'support@imanview.com')}
      >
        <Icon name="headphones" size={16} color={COLORS.primary} />
        <Text style={styles.supportLinkText}>Contact Support</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Background Decoration */}
      <View style={styles.background}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
      </View>

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Icon name="arrow-left" size={24} color={COLORS.text} />
      </TouchableOpacity>

      {/* Main Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>ImanView</Text>
          <View style={styles.logoBadge}>
            <Text style={styles.badgeText}>Verify</Text>
          </View>
        </View>

        {/* Status Screen */}
        {verificationStatus === 'verifying' && renderVerifying()}
        {verificationStatus === 'success' && renderSuccess()}
        {verificationStatus === 'error' && renderError()}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  circle: {
    position: 'absolute',
    borderRadius: 500,
    opacity: 0.1,
  },
  circle1: {
    width: 300,
    height: 300,
    backgroundColor: COLORS.primary,
    top: -100,
    right: -100,
  },
  circle2: {
    width: 200,
    height: 200,
    backgroundColor: COLORS.secondary,
    bottom: -50,
    left: -50,
  },
  circle3: {
    width: 150,
    height: 150,
    backgroundColor: COLORS.primary,
    bottom: 100,
    right: 20,
  },
  backButton: {
    position: 'absolute',
    top: SPACING.xl * 2,
    left: SPACING.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logoText: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  logoBadge: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    marginLeft: SPACING.sm,
  },
  badgeText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  statusContainer: {
    width: '100%',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: SPACING.xl,
  },
  iconBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  successBackground: {
    borderColor: COLORS.success,
  },
  errorBackground: {
    borderColor: COLORS.error,
  },
  statusTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  statusText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 22,
    paddingHorizontal: SPACING.lg,
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emailText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    marginLeft: SPACING.sm,
  },
  resendButton: {
    paddingVertical: SPACING.md,
  },
  resendButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
  },
  successDetails: {
    width: '100%',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  detailText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    marginLeft: SPACING.sm,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    marginBottom: SPACING.md,
  },
  loginButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  redirectText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
  },
  errorCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
    alignItems: 'center',
  },
  errorCardText: {
    color: COLORS.warning,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  buttonGroup: {
    width: '100%',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  button: {
    paddingVertical: SPACING.md,
    borderRadius: 30,
    alignItems: 'center',
  },
  resendPrimaryButton: {
    backgroundColor: COLORS.primary,
  },
  resendPrimaryButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  backButtonText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.md,
  },
  supportLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  supportLinkText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
  },
});

export default VerifyEmailScreen;