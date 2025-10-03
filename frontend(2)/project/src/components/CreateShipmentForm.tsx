import React, { useState } from 'react';
import { Package, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { ShipmentEvent, UserRole } from '../types/shipment';
import { submitToBlockchain } from '../utils/blockchain';
import { useMetaMask } from '../context/MetaMaskContext';

interface CreateShipmentFormProps {
  userRole: UserRole;
  onShipmentCreated: (event: ShipmentEvent) => void;
}

const CreateShipmentForm: React.FC<CreateShipmentFormProps> = ({ userRole, onShipmentCreated }) => {
  const { metamaskState } = useMetaMask();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    type: 'success' | 'error';
    message: string;
    transactionHash?: string;
  } | null>(null);
  
  const [formData, setFormData] = useState({
    trackingId: '',
    origin: '',
    destination: '',
    carrier: '',
    description: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);

    try {
      // Generate tracking ID if not provided
      const trackingId = formData.trackingId || `SHP${Date.now()}`;
      
      // Check if MetaMask is connected
      if (!metamaskState.isConnected || !metamaskState.contract) {
        throw new Error("Please connect to MetaMask first");
      }
      
      // Create delivery details string
      const deliveryDetails = `Carrier: ${formData.carrier}, Description: ${formData.description || 'N/A'}`;
      
      // Submit to smart contract
      const tx = await metamaskState.contract.createShipment(
        formData.origin,
        formData.destination,
        deliveryDetails
      );
      
      // Wait for transaction to be mined
      await tx.wait();
      
      // Create event data for UI
      const eventData = {
        id: Date.now().toString(),
        trackingId,
        status: 'created' as const,
        location: formData.origin,
        description: formData.description || 'Shipment created and ready for pickup',
        timestamp: new Date()
      };
      
      const completeEvent: ShipmentEvent = {
        ...eventData,
        transactionHash: tx.hash,
        blockNumber: tx.blockNumber || 0
      };

      onShipmentCreated(completeEvent);
      
      setResult({
        type: 'success',
        message: 'Shipment created and recorded on blockchain',
        transactionHash: tx.hash
      });

      // Reset form
      setFormData({
        trackingId: '',
        origin: '',
        destination: '',
        carrier: '',
        description: ''
      });

    } catch (error) {
      console.error("Error creating shipment:", error);
      setResult({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to create shipment. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isAuthorized = userRole === 'shipper' || userRole === 'manager';

  if (!isAuthorized) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
          <p className="text-gray-600">
            Only shippers and managers can create new shipments.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <Package className="h-6 w-6 text-blue-600" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Create New Shipment</h3>
            <p className="text-sm text-gray-500">Record a new shipment on the blockchain</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="flex justify-start mb-4">
          <button
            type="button"
            onClick={() => metamaskState.isConnected ? {} : window.ethereum?.request({ method: 'eth_requestAccounts' })}
            className={`px-6 py-3 rounded-lg focus:ring-2 focus:ring-offset-2 transition-colors flex items-center space-x-2 ${
              metamaskState.isConnected
                ? 'bg-green-100 text-green-700 border border-green-300'
                : 'bg-amber-100 text-amber-700 border border-amber-300 hover:bg-amber-200'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M19 7V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2" />
              <path d="M1 7h22v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7Z" />
              <path d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            </svg>
            <span>
              {metamaskState.isConnected
                ? `Connected: ${metamaskState.account?.substring(0, 6)}...${metamaskState.account?.substring(38)}`
                : 'Connect Wallet'}
            </span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tracking ID (Optional)
            </label>
            <input
              type="text"
              value={formData.trackingId}
              onChange={(e) => setFormData({ ...formData, trackingId: e.target.value })}
              placeholder="Auto-generated if empty"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Carrier *
            </label>
            <input
              type="text"
              value={formData.carrier}
              onChange={(e) => setFormData({ ...formData, carrier: e.target.value })}
              placeholder="e.g., Global Express"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Origin *
            </label>
            <input
              type="text"
              value={formData.origin}
              onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
              placeholder="e.g., Shanghai, China"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Destination *
            </label>
            <input
              type="text"
              value={formData.destination}
              onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              placeholder="e.g., Los Angeles, USA"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Optional description of the shipment contents"
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          />
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => metamaskState.isConnected ? {} : window.ethereum?.request({ method: 'eth_requestAccounts' })}
            className={`px-6 py-3 rounded-lg focus:ring-2 focus:ring-offset-2 transition-colors flex items-center space-x-2 ${
              metamaskState.isConnected
                ? 'bg-green-100 text-green-700 border border-green-300'
                : 'bg-amber-100 text-amber-700 border border-amber-300 hover:bg-amber-200'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M19 7V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2" />
              <path d="M1 7h22v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7Z" />
              <path d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            </svg>
            <span>
              {metamaskState.isConnected
                ? `Connected: ${metamaskState.account?.substring(0, 6)}...${metamaskState.account?.substring(38)}`
                : 'Connect Wallet'}
            </span>
          </button>
          
          <button
            type="submit"
            disabled={isLoading || !formData.origin || !formData.destination || !formData.carrier || !metamaskState.isConnected}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating Shipment...</span>
              </>
            ) : (
              <>
                <Package className="h-4 w-4" />
                <span>Create Shipment</span>
              </>
            )}
          </button>
        </div>

        {result && (
          <div className={`p-4 rounded-lg border ${
            result.type === 'success' 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-start space-x-3">
              {result.type === 'success' ? (
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              )}
              <div>
                <p className={`text-sm font-medium ${
                  result.type === 'success' ? 'text-green-800' : 'text-red-800'
                }`}>
                  {result.message}
                </p>
                {result.transactionHash && (
                  <div className="mt-2">
                    <p className="text-xs text-green-600">Transaction Hash:</p>
                    <p className="text-xs font-mono text-green-800 break-all">
                      {result.transactionHash}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default CreateShipmentForm;