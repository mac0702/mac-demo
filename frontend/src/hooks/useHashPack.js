import { useState, useEffect } from 'react';
import { Client, AccountId, PrivateKey } from '@hashgraph/sdk';
import toast from 'react-hot-toast';

export const useHashPack = () => {
  const [client, setClient] = useState(null);
  const [accountId, setAccountId] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  // Initialize Hedera client
  useEffect(() => {
    // For testnet, you can set up a client
    // In production, this would be configured based on user's choice
    const hederaClient = Client.forTestnet();
    setClient(hederaClient);
  }, []);

  // Connect to HashPack wallet
  const connectWallet = async () => {
    if (!window.hashpack) {
      toast.error('Please install HashPack wallet!');
      return;
    }

    try {
      setLoading(true);

      // Request connection to HashPack
      const result = await window.hashpack.connect({
        appMetadata: {
          name: 'ML Validation Platform',
          description: 'Blockchain-based ML model validation',
          icon: 'https://example.com/icon.png'
        }
      });

      if (result.success) {
        const accountId = AccountId.fromString(result.data.accountId);
        setAccountId(accountId.toString());
        setIsConnected(true);
        toast.success('HashPack wallet connected!');
      } else {
        toast.error('Failed to connect to HashPack');
      }
    } catch (error) {
      console.error('Error connecting to HashPack:', error);
      toast.error('Failed to connect to HashPack');
    } finally {
      setLoading(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccountId('');
    setIsConnected(false);
    toast.success('HashPack wallet disconnected');
  };

  // Format account ID for display
  const formatAccountId = (id) => {
    if (!id) return '';
    return `${id.substring(0, 6)}...${id.substring(id.length - 4)}`;
  };

  return {
    client,
    accountId,
    isConnected,
    loading,
    connectWallet,
    disconnectWallet,
    formatAccountId
  };
};
