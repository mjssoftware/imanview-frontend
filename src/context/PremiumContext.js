import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { PREMIUM_TYPES } from '../constants';

const PremiumContext = createContext({});

export const usePremium = () => useContext(PremiumContext);

export const PremiumProvider = ({ children }) => {
  const [premiumProfile, setPremiumProfile] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [liveStatus, setLiveStatus] = useState('offline');
  const [subscriptions, setSubscriptions] = useState(null);
  const [earnings, setEarnings] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const { user } = useAuth();

  // Load premium profile data
  const loadPremiumProfile = async (userId, refresh = false) => {
    try {
      setIsLoading(true);
      
      // Mock API call - replace with actual API
      const mockProfile = {
        id: userId || user?.id,
        name: 'John Creator',
        username: 'john_creator',
        avatar: 'https://via.placeholder.com/120',
        coverImage: 'https://via.placeholder.com/800x400',
        bio: 'Professional content creator | Live streams daily | Join my community!',
        premiumType: PREMIUM_TYPES.CREATOR,
        followersCount: 12500,
        subscribersCount: 350,
        totalViews: 250000,
        verifiedAt: '2024-01-01',
      };

      const mockAnalytics = {
        todayViews: 1250,
        viewsChange: 15,
        todayEarnings: 45.50,
        earningsChange: 8,
        newFollowers: 23,
        followersChange: 12,
        liveViewers: 342,
        engagementRate: 4.5,
      };

      const mockSubscriptions = {
        tiers: [
          {
            name: 'Basic',
            price: 4.99,
            benefits: ['Exclusive content', 'Badge', 'Early access'],
          },
          {
            name: 'Premium',
            price: 9.99,
            benefits: ['All Basic', 'Live chats', 'Behind scenes'],
          },
          {
            name: 'VIP',
            price: 19.99,
            benefits: ['All Premium', '1-on-1 calls', 'Merchandise'],
          },
        ],
        totalSubscribers: 350,
        monthlyRevenue: 2450,
      };

      const mockEarnings = {
        total: 12500,
        thisMonth: 1250,
        pending: 350,
        gifts: 450,
        subscriptions: 800,
        tips: 150,
      };

      setPremiumProfile(mockProfile);
      setAnalytics(mockAnalytics);
      setSubscriptions(mockSubscriptions);
      setEarnings(mockEarnings);
      
    } catch (error) {
      console.log('Error loading premium profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Start live stream
  const startLiveStream = async (streamData) => {
    try {
      setIsLoading(true);
      // API call to start stream
      setLiveStatus('live');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // End live stream
  const endLiveStream = async (streamId) => {
    try {
      setIsLoading(true);
      // API call to end stream
      setLiveStatus('offline');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Create subscription tier
  const createSubscriptionTier = async (tierData) => {
    try {
      setIsLoading(true);
      // API call to create tier
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Request payout
  const requestPayout = async (amount, method) => {
    try {
      setIsLoading(true);
      // API call to request payout
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PremiumContext.Provider
      value={{
        premiumProfile,
        analytics,
        liveStatus,
        subscriptions,
        earnings,
        isLoading,
        loadPremiumProfile,
        startLiveStream,
        endLiveStream,
        createSubscriptionTier,
        requestPayout,
      }}
    >
      {children}
    </PremiumContext.Provider>
  );
};