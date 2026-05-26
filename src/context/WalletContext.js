import React, { createContext, useState, useContext, useEffect } from 'react';
import * as Linking from 'expo-linking';
import { walletAPI } from '../api/wallet';
import { useAuth } from './AuthContext';

const WalletContext = createContext({});

export const useWallet = () => useContext(WalletContext);

export const WalletProvider = ({ children }) => {
  const [wallet, setWallet] = useState(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [gifts, setGifts] = useState([]);
  const [mySubscriptions, setMySubscriptions] = useState([]);
  const [mySubscribers, setMySubscribers] = useState([]);
  const [depositMethods, setDepositMethods] = useState([]);
  const [withdrawalMethods, setWithdrawalMethods] = useState([]);
  const [subscriptionTiers, setSubscriptionTiers] = useState([]);
  const [topGifters, setTopGifters] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [hasMoreTransactions, setHasMoreTransactions] = useState(true);
  const [transactionPage, setTransactionPage] = useState(1);
  
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadWalletData();
      loadGifts();
      loadDepositMethods();
      loadWithdrawalMethods();
      loadMySubscriptions();
      if (user.isCreator) {
        loadMySubscribers();
      }
    }
  }, [user]);

  // ============ WALLET MANAGEMENT ============

  const loadWalletData = async () => {
    try {
      setIsLoading(true);
      const data = await walletAPI.getWallet();

     if (data && data.wallet) {
      setWallet(data.wallet);
      setBalance(data.wallet.balance);
      }
    } catch (error) {
      console.log('Error loading wallet:', error);
    }finally {
      setIsLoading(false);
    }
  };

  const loadTransactions = async (refresh = false) => {
    if (isLoading) return;
    
    try {
      setIsLoading(true);
      const newPage = refresh ? 1 : transactionPage;
      const data = await walletAPI.getTransactions(newPage, 20);
      
      if (refresh) {
        setTransactions(data.transactions);
        setTransactionPage(2);
      } else {
        setTransactions(prev => [...prev, ...data.transactions]);
        setTransactionPage(prev => prev + 1);
      }
      
      setHasMoreTransactions(data.hasMore);
    } catch (error) {
      console.log('Error loading transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTransaction = async (transactionId) => {
    try {
      return await walletAPI.getTransaction(transactionId);
    } catch (error) {
      console.log('Error getting transaction:', error);
      return null;
    }
  };

  // ============ DEPOSIT METHODS ============

  const loadDepositMethods = async () => {
    try {
      const methods = await walletAPI.getDepositMethods();
      setDepositMethods(methods);
    } catch (error) {
      console.log('Error loading deposit methods:', error);
    }
  };

  const createDeposit = async (depositData) => {
  setIsLoading(true);
  try {
    const result = await walletAPI.createDeposit(depositData);
      
      if (result.success && result.data.checkout_url) {
      
     await Linking.openURL(result.data.checkout_url);
      return { success: true };
    }
   return { success: false, error: 'Failed to get URL' };
  } catch (err) {
    return { success: false, error: err.message };
  } finally {
    setIsLoading(false);
  }
};

  // ============ GIFT SYSTEM ============

  const loadGifts = async () => {
    try {
      const giftsData = await walletAPI.getAllGifts();
      setGifts(giftsData);
    } catch (error) {
      console.log('Error loading gifts:', error);
    }
  };

  const getGift = async (giftId) => {
    try {
      return await walletAPI.getGift(giftId);
    } catch (error) {
      console.log('Error getting gift:', error);
      return null;
    }
  };

const sendGift = async (creatorId, giftId, message, quantity, isPublic) => {
  try {
    setIsLoading(true);

 
    const gift = gifts.find(g => g.id === giftId);
    const totalCost = gift.price * quantity;

    if (!gift) throw new Error('Gift not found');

  
    if (balance < gift.price) throw new Error('Insufficient balance');

    setBalance(prev => prev - totalCost);
  
   const result = await walletAPI.sendGift({
      creatorId,
      giftId,
      message,
      quantity,
      isPublic
    });
   
    if (result.transaction) {
      setTransactions(prev => [result.transaction, ...prev]);
    }

   
    setTopGifters(prev => {
     
      const currentCreatorGifters = prev[creatorId] ? [...prev[creatorId]] : [];
      
      const existingGifterIndex = currentCreatorGifters.findIndex(g => g.userId === user.id);

      if (existingGifterIndex > -1) {
       
        currentCreatorGifters[existingGifterIndex] = {
          ...currentCreatorGifters[existingGifterIndex],
          totalAmount: currentCreatorGifters[existingGifterIndex].totalAmount + gift.price
        };
      } else {
       
        currentCreatorGifters.push({
          userId: user.id,
          username: user.username,
          avatar: user.avatar,
          totalAmount: gift.price,
        });
      }

      
      const sortedGifters = currentCreatorGifters.sort((a, b) => b.totalAmount - a.totalAmount);

      return {
        ...prev,
        [creatorId]: sortedGifters
      };
    });

    return { success: true, data: result };

  } catch (error) {        
    const gift = gifts.find(g => g.id === giftId);
    if (gift) {
      const tatalCost = gift.price * quantity;
      setBalance(prev => prev + (gift.price * quantity));
    }
    return { success: false, error: error.message };
  } finally {
    setIsLoading(false);
  }
};

const loadTopGifters = async (creatorId, period = 'all') => {
  try {
    const data = await walletAPI.getTopGifters(creatorId, period);
   
    setTopGifters(prev => ({ 
      ...prev, 
      [creatorId]: data 
    }));
    return data;
  } catch (error) {
    console.log('Error loading top gifters:', error);
    return [];
  }
};

  // ============ SUBSCRIPTION SYSTEM ============

  const loadSubscriptionTiers = async (creatorId) => {
    try {
      const tiers = await walletAPI.getSubscriptionTiers(creatorId);
      setSubscriptionTiers(tiers);
      return tiers;
    } catch (error) {
      console.log('Error loading subscription tiers:', error);
      return [];
    }
  };

  const loadMySubscriptions = async () => {
    try {
      const subs = await walletAPI.getMySubscriptions();
      setMySubscriptions(subs);
    } catch (error) {
      console.log('Error loading subscriptions:', error);
    }
  };

  const loadMySubscribers = async () => {
    try {
      const subs = await walletAPI.getMySubscribers();
      setMySubscribers(subs);
    } catch (error) {
      console.log('Error loading subscribers:', error);
    }
  };

  const subscribeToCreator = async (creatorId, tierId) => {
    try {
      setIsLoading(true);
      
      // Find tier for price
      const tier = subscriptionTiers.find(t => t.id === tierId);
      if (!tier) {
        throw new Error('Tier not found');
      }

      // Check balance for first month
      if (balance < tier.price) {
        throw new Error('Insufficient balance');
      }

      // Optimistic update
      setBalance(prev => prev - tier.price);

      const result = await walletAPI.subscribeToCreator(creatorId, tierId);
      
      // Add transaction
      if (result.transaction) {
        setTransactions(prev => [result.transaction, ...prev]);
      }

      // Update subscriptions list
      await loadMySubscriptions();
      
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const cancelSubscription = async (subscriptionId) => {
    try {
      setIsLoading(true);
      const result = await walletAPI.cancelSubscription(subscriptionId);
      
      // Update subscriptions list
      setMySubscriptions(prev => 
        prev.map(sub => 
          sub.id === subscriptionId ? { ...sub, status: 'cancelled' } : sub
        )
      );
      
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // ============ WITHDRAWAL SYSTEM ============

  const loadWithdrawalMethods = async () => {
    try {
      const methods = await walletAPI.getWithdrawalMethods();
      setWithdrawalMethods(methods);
    } catch (error) {
      console.log('Error loading withdrawal methods:', error);
    }
  };

  const requestWithdrawal = async (amount, method, details) => {
    try {
      setIsLoading(true);

      // Check balance
      if (balance < amount) {
        throw new Error('Insufficient balance');
      }

      // Optimistic update
      setBalance(prev => prev - amount);

      const result = await walletAPI.requestWithdrawal(amount, method, details);
      
      if (result.transaction) {
        setTransactions(prev => [result.transaction, ...prev]);
      }
      
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const loadWithdrawalHistory = async () => {
    try {
      return await walletAPI.getWithdrawalHistory();
    } catch (error) {
      console.log('Error loading withdrawal history:', error);
      return [];
    }
  };

  // ============ EARNINGS (for creators) ============

  const getEarningsSummary = async (period = 'month') => {
    try {
      // This would be a custom endpoint
      // For now, calculate from transactions
      const earnings = transactions
        .filter(t => 
          t.type === 'gift_received' || 
          t.type === 'subscription' ||
          t.type === 'tip'
        )
        .reduce((sum, t) => sum + t.amount, 0);
      
      return {
        total: earnings,
        thisMonth: 0, // Calculate based on date
        pending: 0,
        available: balance,
      };
    } catch (error) {
      console.log('Error getting earnings summary:', error);
      return null;
    }
  };

  return (
    <WalletContext.Provider
      value={{
        // State
        wallet,
        balance,
        transactions,
        gifts,
        mySubscriptions,
        mySubscribers,
        depositMethods,
        withdrawalMethods,
        subscriptionTiers,
        topGifters,
        isLoading,
        hasMoreTransactions,

        // Wallet functions
        loadWalletData,
        loadTransactions,
        getTransaction,
        refreshWallet: loadWalletData,

        // Deposit functions
        loadDepositMethods,
        createDeposit,

        // Gift functions
        loadGifts,
        getGift,
        sendGift,
        loadTopGifters,

        // Subscription functions
        loadSubscriptionTiers,
        loadMySubscriptions,
        loadMySubscribers,
        subscribeToCreator,
        cancelSubscription,

        // Withdrawal functions
        loadWithdrawalMethods,
        requestWithdrawal,
        loadWithdrawalHistory,

        // Earnings functions
        getEarningsSummary,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};