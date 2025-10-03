import React from 'react';
import { Package, Shield, Users, Wallet } from 'lucide-react';
import { UserRole } from '../types/shipment';
import { useMetaMask } from '../context/MetaMaskContext';

interface HeaderProps {
  userRole: UserRole;
  userName: string;
}

const Header: React.FC<HeaderProps> = ({ userRole, userName }) => {
  const { metamaskState, isConnecting, error, connectWallet } = useMetaMask();

  const getRoleConfig = (role: UserRole) => {
    switch (role) {
      case 'shipper':
        return { icon: Package, label: 'Shipper', color: 'text-blue-600' };
      case 'freight_forwarder':
        return { icon: Shield, label: 'Freight Forwarder', color: 'text-green-600' };
      case 'customs':
        return { icon: Shield, label: 'Customs Officer', color: 'text-amber-600' };
      case 'manager':
        return { icon: Users, label: 'Operations Manager', color: 'text-purple-600' };
    }
  };

  const { icon: Icon, label, color } = getRoleConfig(userRole);

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Package className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">BlockShip Logistics</h1>
            <p className="text-sm text-gray-500">Blockchain-Verified Supply Chain</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={connectWallet}
            disabled={isConnecting || metamaskState.isConnected}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 text-sm font-medium transition-colors ${
              metamaskState.isConnected
                ? 'bg-green-100 text-green-700 border border-green-300'
                : 'bg-amber-100 text-amber-700 border border-amber-300 hover:bg-amber-200'
            }`}
          >
            <Wallet className="h-4 w-4" />
            <span>
              {metamaskState.isConnected
                ? `Connected: ${metamaskState.account?.substring(0, 6)}...${metamaskState.account?.substring(38)}`
                : isConnecting
                ? 'Connecting...'
                : 'Connect Wallet'}
            </span>
          </button>
          
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">{userName}</p>
            <div className="flex items-center space-x-1">
              <Icon className={`h-4 w-4 ${color}`} />
              <p className={`text-xs ${color} font-medium`}>{label}</p>
            </div>
          </div>
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-gray-700">
              {userName.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
      
      {error && (
        <div className="mt-2 px-6">
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;