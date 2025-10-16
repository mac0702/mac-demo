import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import Web3Modal from 'web3modal';
import { CONTRACT_ADDRESSES, CONTRACT_ABIS } from '../contracts/contractConfig';
import toast from 'react-hot-toast';

export const useWeb3 = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState('');
  const [contracts, setContracts] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [web3Modal, setWeb3Modal] = useState(null);

  // Initialize provider and web3modal
  useEffect(() => {
    const initProvider = async () => {
      const web3ModalInstance = new Web3Modal({
        network: "mainnet", // or testnet
        cacheProvider: true,
        providerOptions: {} // can add more wallet options here
      });
      setWeb3Modal(web3ModalInstance);

      if (web3ModalInstance.cachedProvider) {
        await connectWallet();
      }
    };

    initProvider();
  }, []);

  // Initialize contracts
  const initContracts = (signer) => {
    try {
      const contractInstances = {
        token: new ethers.Contract(CONTRACT_ADDRESSES.MLValidationToken, CONTRACT_ABIS.MLValidationToken, signer),
        staking: new ethers.Contract(CONTRACT_ADDRESSES.StakingContract, CONTRACT_ABIS.StakingContract, signer),
        modelRegistry: new ethers.Contract(CONTRACT_ADDRESSES.ModelRegistry, CONTRACT_ABIS.ModelRegistry, signer),
        validation: new ethers.Contract(CONTRACT_ADDRESSES.ValidationContract, CONTRACT_ABIS.ValidationContract, signer)
      };
      setContracts(contractInstances);
    } catch (error) {
      console.error('Error initializing contracts:', error);
      toast.error('Failed to initialize contracts');
    }
  };

  // Connect wallet
  const connectWallet = async () => {
    if (!web3Modal) return;

    try {
      setLoading(true);
      const instance = await web3Modal.connect();
      const provider = new ethers.BrowserProvider(instance);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      setProvider(provider);
      setSigner(signer);
      setAccount(address);
      setIsConnected(true);

      initContracts(signer);
      toast.success('Wallet connected!');
    } catch (error) {
      console.error('Error connecting wallet:', error);
      toast.error('Failed to connect wallet');
    } finally {
      setLoading(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    if (web3Modal) {
      web3Modal.clearCachedProvider();
    }
    setProvider(null);
    setSigner(null);
    setAccount('');
    setContracts({});
    setIsConnected(false);
    toast.success('Wallet disconnected');
  };

  // Format address for display
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  // Format token amount
  const formatTokens = (amount, decimals = 18) => {
    if (!amount) return '0';
    return parseFloat(ethers.formatUnits(amount.toString(), decimals)).toFixed(2);
  };

  // Dry run mint token
  const dryRunMint = async (to, amount) => {
    if (!contracts.token || !isConnected) {
      toast.error('Wallet not connected or contract not initialized');
      return null;
    }

    try {
      setLoading(true);
      // Use callStatic to simulate the mint function
      const result = await contracts.token.mint.staticCall(to, ethers.parseUnits(amount.toString(), 18));
      toast.success('Dry run successful! Mint would succeed.');
      return result;
    } catch (error) {
      console.error('Dry run mint failed:', error);
      toast.error(`Dry run failed: ${error.message}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    provider,
    signer,
    account,
    contracts,
    isConnected,
    loading,
    connectWallet,
    disconnectWallet,
    formatAddress,
    formatTokens,
    dryRunMint
  };
};