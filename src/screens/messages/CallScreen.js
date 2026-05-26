import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useMessages } from '../../context/MessagesContext';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

const { width, height } = Dimensions.get('window');

const CallScreen = ({ navigation, route }) => {
  const { conversationId, type, participants } = route.params;
  const [callStatus, setCallStatus] = useState('connecting'); // connecting, connected, ended
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(type === 'video');
  
  const { activeCall, endCall } = useMessages();
  const timerRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Start pulse animation for connecting state
    if (callStatus === 'connecting') {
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
    }

    // Start timer when connected
    if (callStatus === 'connected') {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [callStatus]);

  // Simulate connection (replace with actual WebRTC logic)
  useEffect(() => {
    const timeout = setTimeout(() => {
      setCallStatus('connected');
    }, 2000);

    return () => clearTimeout(timeout);
  }, []);

  const handleEndCall = () => {
    endCall(activeCall?.callId);
    navigation.goBack();
  };

  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCallStatusText = () => {
    switch (callStatus) {
      case 'connecting':
        return 'Connecting...';
      case 'connected':
        return formatDuration(callDuration);
      case 'ended':
        return 'Call ended';
      default:
        return '';
    }
  };

  const renderParticipant = (participant, index) => (
    <View key={participant.id} style={styles.participantContainer}>
      <Image 
        source={{ uri: participant.avatar || 'https://ui-avatars.com/api/?name=' + item.name }}
        style={[
          styles.participantVideo,
          !isVideoEnabled && styles.participantAudioOnly
        ]}
      />
      
      {!isVideoEnabled && (
        <View style={styles.audioOnlyOverlay}>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
          <View style={styles.audioAvatar}>
            <Text style={styles.avatarText}>
              {participant.name.charAt(0)}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.participantNameContainer}>
        <Text style={styles.participantName}>{participant.name}</Text>
        {callStatus === 'connected' && (
          <View style={styles.speakingIndicator} />
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Background */}
      <View style={styles.background}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
      </View>

      {/* Call Status */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>
          {getCallStatusText()}
        </Text>
      </View>

      {/* Participants */}
      <View style={styles.participantsContainer}>
        {participants.map(renderParticipant)}
      </View>

      {/* Call Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.controlsRow}>
          <TouchableOpacity 
            style={[styles.controlButton, isMuted && styles.controlButtonActive]}
            onPress={() => setIsMuted(!isMuted)}
          >
            <Icon 
              name={isMuted ? 'mic-off' : 'mic'} 
              size={24} 
              color={isMuted ? COLORS.error : COLORS.text} 
            />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.controlButton, isSpeaker && styles.controlButtonActive]}
            onPress={() => setIsSpeaker(!isSpeaker)}
          >
            <Icon 
              name={isSpeaker ? 'volume-2' : 'volume-x'} 
              size={24} 
              color={isSpeaker ? COLORS.primary : COLORS.text} 
            />
          </TouchableOpacity>

          {type === 'video' && (
            <TouchableOpacity 
              style={[styles.controlButton, !isVideoEnabled && styles.controlButtonActive]}
              onPress={() => setIsVideoEnabled(!isVideoEnabled)}
            >
              <Icon 
                name={isVideoEnabled ? 'video' : 'video-off'} 
                size={24} 
                color={!isVideoEnabled ? COLORS.error : COLORS.text} 
              />
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            style={[styles.controlButton]}
            onPress={() => {}}
          >
            <Icon name="more-horizontal" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.endCallButton}
          onPress={handleEndCall}
        >
          <Icon name="phone-off" size={30} color={COLORS.text} />
        </TouchableOpacity>
      </View>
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
    width: 400,
    height: 400,
    backgroundColor: COLORS.primary,
    top: -100,
    right: -100,
  },
  circle2: {
    width: 300,
    height: 300,
    backgroundColor: COLORS.secondary,
    bottom: -50,
    left: -50,
  },
  statusContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  statusText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.lg,
    fontWeight: '500',
  },
  participantsContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: SPACING.sm,
    marginTop: 100,
  },
  participantContainer: {
    width: '50%',
    height: height * 0.3,
    padding: SPACING.xs,
    position: 'relative',
  },
  participantVideo: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    backgroundColor: COLORS.surface,
  },
  participantAudioOnly: {
    opacity: 0.7,
  },
  audioOnlyOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
  },
  audioAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
  },
  participantNameContainer: {
    position: 'absolute',
    bottom: SPACING.sm,
    left: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 15,
  },
  participantName: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    marginRight: SPACING.xs,
  },
  speakingIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  controlButtonActive: {
    backgroundColor: COLORS.primary,
  },
  endCallButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
   
  },
});

export default CallScreen;