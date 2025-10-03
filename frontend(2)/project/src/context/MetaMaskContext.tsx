import React, { createContext, useState, useContext, ReactNode } from 'react';
import { MetaMaskState, initialMetaMaskState, connectToMetaMask } from '../utils/metamask';

interface MetaMaskContextType {
  metamaskState: MetaMaskState;
  isConnecting: boolean;
  error: string | null;
  connectWallet: () => Promise<void>;
}

const MetaMaskContext = createContext<MetaMaskContextType>({
  metamaskState: initialMetaMaskState,
  isConnecting: false,
  error: null,
  connectWallet: async () => {}
});

export const useMetaMask = () => useContext(MetaMaskContext);

interface MetaMaskProviderProps {
  children: ReactNode;
}

export const MetaMaskProvider: React.FC<MetaMaskProviderProps> = ({ children }) => {
  const [metamaskState, setMetamaskState] = useState<MetaMaskState>(initialMetaMaskState);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connectWallet = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const state = await connectToMetaMask();
      setMetamaskState(state);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to MetaMask');
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <MetaMaskContext.Provider value={{ metamaskState, isConnecting, error, connectWallet }}>
      {children}
    </MetaMaskContext.Provider>
  );
};