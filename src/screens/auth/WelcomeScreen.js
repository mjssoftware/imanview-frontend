import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
  Dimensions,
} from 'react-native';
import AuthButton from '../../components/AuthButton';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const { width, height } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Background gradient */}
      <View style={styles.background}>
        <View style={styles.gradientTop} />
        <View style={styles.gradientBottom} />
      </View>

      {/* Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>ImanView</Text>
            <View style={styles.logoBadge}>
              <Text style={styles.badgeText}>BETA</Text>
            </View>
          </View>
        </Animated.View>

        <Text style={styles.title}>Welcome to{'\n'}ImanView</Text>
        
        <Text style={styles.subtitle}>
          Share your moments, connect with friends,{'\n'}
          and discover amazing content
        </Text>

        <View style={styles.featuresContainer}>
          <FeatureItem
            icon="🎥"
            text="Short Videos"
            delay={200}
            fadeAnim={fadeAnim}
          />
          <FeatureItem
            icon="💬"
            text="Real-time Chat"
            delay={400}
            fadeAnim={fadeAnim}
          />
          <FeatureItem
            icon="🎁"
            text="Send Gifts"
            delay={600}
            fadeAnim={fadeAnim}
          />
        </View>
      </Animated.View>

      {/* Buttons */}
      <Animated.View style={[styles.buttonContainer, { opacity: fadeAnim }]}>
        <AuthButton
          title="Create Account"
          onPress={() => navigation.navigate('Register')}
        />
        <AuthButton
          title="Sign In"
          variant="outline"
          onPress={() => navigation.navigate('Login')}
          style={styles.signInButton}
        />
      </Animated.View>
    </View>
  );
};

const FeatureItem = ({ icon, text, delay, fadeAnim }) => {
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 600,
      delay,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.featureItem,
        {
          transform: [{ translateY }],
          opacity: fadeAnim,
        },
      ]}
    >
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </Animated.View>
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
  gradientTop: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: height * 0.5,
    backgroundColor: 'rgba(138, 43, 226, 0.1)',
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    transform: [{ scaleX: 2 }],
  },
  gradientBottom: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: height * 0.5,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    transform: [{ scaleX: 2 }],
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
    marginBottom: SPACING.lg,
  },
  logoText: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    color: COLORS.primary,
    textShadowColor: 'rgba(138, 43, 226, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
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
    fontWeight: 'bold',
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 24,
  },
  featuresContainer: {
    width: '100%',
    marginTop: SPACING.xl,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
  },
  featureText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  buttonContainer: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  signInButton: {
    marginTop: SPACING.sm,
  },
});

export default WelcomeScreen;