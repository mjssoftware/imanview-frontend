import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, SHADOWS } from '../../../utils/theme';
const { width, height } = Dimensions.get('window');

const GiftAnimation = ({ gift, visible, onComplete }) => {
  const animations = useRef({
    scale: new Animated.Value(0),
    opacity: new Animated.Value(1),
    translateY: new Animated.Value(0),
    rotate: new Animated.Value(0),
  }).current;

  const particles = useRef(
    Array(8).fill(0).map(() => ({
      scale: new Animated.Value(0),
      translateX: new Animated.Value(0),
      translateY: new Animated.Value(0),
      opacity: new Animated.Value(1),
    }))
  ).current;

  useEffect(() => {
    if (visible) {
      startAnimation();
    }
  }, [visible]);

  const startAnimation = () => {
    // Main gift animation
    Animated.sequence([
      Animated.parallel([
        Animated.spring(animations.scale, {
          toValue: 1.5,
          friction: 4,
          useNativeDriver: true,
        }),
        Animated.timing(animations.translateY, {
          toValue: -50,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(animations.rotate, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(500),
      Animated.parallel([
        Animated.timing(animations.scale, {
          toValue: 2,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(animations.opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      startParticleAnimation();
      setTimeout(() => onComplete?.(), 1000);
    });

    // Particle animations
    particles.forEach((particle, index) => {
      const angle = (index / particles.length) * Math.PI * 2;
      const distance = 100;

      Animated.sequence([
        Animated.delay(index * 50),
        Animated.parallel([
          Animated.spring(particle.scale, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }),
          Animated.timing(particle.translateX, {
            toValue: Math.cos(angle) * distance,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(particle.translateY, {
            toValue: Math.sin(angle) * distance,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(particle.opacity, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    });
  };

  const startParticleAnimation = () => {
    // Secondary particle burst
    for (let i = 0; i < 12; i++) {
      setTimeout(() => {
        const angle = (i / 12) * Math.PI * 2;
        const distance = 150;
        const particle = {
          scale: new Animated.Value(0),
          translateX: new Animated.Value(0),
          translateY: new Animated.Value(0),
          opacity: new Animated.Value(1),
        };

        Animated.parallel([
          Animated.spring(particle.scale, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }),
          Animated.timing(particle.translateX, {
            toValue: Math.cos(angle) * distance,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(particle.translateY, {
            toValue: Math.sin(angle) * distance,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(particle.opacity, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ]).start();
      }, i * 30);
    }
  };

  if (!visible) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Main Gift */}
      <Animated.View
        style={[
          styles.giftContainer,
          {
            transform: [
              { scale: animations.scale },
              { translateY: animations.translateY },
              {
                rotate: animations.rotate.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
            opacity: animations.opacity,
          },
        ]}
      >
        <View style={[styles.gift, { backgroundColor: gift.color || COLORS.primary }]}>
          <Icon name="gift" size={40} color={COLORS.text} />
        </View>
      </Animated.View>

      {/* Particles */}
      {particles.map((particle, index) => (
        <Animated.View
          key={index}
          style={[
            styles.particle,
            {
              transform: [
                { scale: particle.scale },
                { translateX: particle.translateX },
                { translateY: particle.translateY },
              ],
              opacity: particle.opacity,
              backgroundColor: gift.color || COLORS.primary,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  giftContainer: {
    position: 'absolute',
  },
  gift: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  particle: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});

export default GiftAnimation;