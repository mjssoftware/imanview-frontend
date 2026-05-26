import React, { useState } from 'react';
import { useWallet } from '../../context/WalletContext'; 
import { useAuth } from '../../context/AuthContext';

const DepositScreen = () => {
  const { user } = useAuth();
  const { createDeposit, isLoading } = useWallet();
  
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  // በፍጥነት ለመምረጥ የሚረዱ መጠኖች
  const quickAmounts = [100, 500, 1000, 5000];

  const handleDeposit = async (e) => {
    e.preventDefault();
    setError('');

    if (!amount || amount < 5) {
      setError('እባክዎ ከ 5 ብር በላይ ያስገቡ');
      return;
    }

    const depositData = {
      amount: parseFloat(amount),
      email: user?.email,
      first_name: user?.firstName || user?.username,
      last_name: user?.lastName || 'User',
      currency: 'ETB'
    };

    const result = await createDeposit(depositData);
    
    if (!result.success) {
      setError(result.error || 'ክፍያውን መጀመር አልተቻለም። እባክዎ ደግመው ይሞክሩ።');
    }
    // ስኬታማ ከሆነ በ WalletContext ውስጥ ወዳለው checkout_url ሪዳይሬክት ያደርገዋል
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-xl shadow-lg mt-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">ገንዘብ ያስገቡ (Deposit)</h2>
      
      <div className="mb-8 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-600 mb-1">የአሁኑ ባላንስ</p>
        <p className="text-2xl font-bold text-blue-900">{user?.balance || 0} ETB</p>
      </div>

      <form onSubmit={handleDeposit}>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">መጠን (Amount in ETB)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full p-4 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-xl font-semibold"
            placeholder="0.00"
          />
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>

        {/* ፈጣን ምርጫዎች */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {quickAmounts.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setAmount(amt.toString())}
              className={`p-3 rounded-lg border-2 transition-all ${
                amount === amt.toString() 
                ? 'border-blue-600 bg-blue-50 text-blue-600' 
                : 'border-gray-100 hover:border-gray-300'
              }`}
            >
              +{amt} ብር
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-4 rounded-xl text-white font-bold text-lg transition-all ${
            isLoading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200 shadow-lg'
          }`}
        >
          {isLoading ? 'በመላክ ላይ...' : 'በ Chapa ይክፈሉ'}
        </button>
      </form>

      <div className="mt-6 flex justify-center items-center space-x-4 opacity-60 text-xs">
        <span>Powered by Chapa</span>
        <div className="h-4 w-px bg-gray-300"></div>
        <span>Secure Payment</span>
      </div>
    </div>
  );
};

export default DepositScreen;