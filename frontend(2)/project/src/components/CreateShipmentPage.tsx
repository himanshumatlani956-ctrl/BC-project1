import React, { useState } from 'react';
import { Package, Loader2, CheckCircle, AlertCircle, Scale, Ruler, Box } from 'lucide-react';
import { ShipmentEvent, PackageDetails, ShipmentFormData } from '../types/shipment';
import { submitToBlockchain } from '../utils/blockchain';

interface CreateShipmentPageProps {
  userName: string;
  onShipmentCreated: (event: ShipmentEvent) => void;
}

const CreateShipmentPage: React.FC<CreateShipmentPageProps> = ({ userName, onShipmentCreated }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    type: 'success' | 'error';
    message: string;
    transactionHash?: string;
    trackingId?: string;
  } | null>(null);
  
  const [formData, setFormData] = useState<ShipmentFormData>({
    trackingId: '',
    origin: '',
    destination: '',
    carrier: '',
    description: '',
    packageDetails: {
      weight: 0,
      weightUnit: 'kg',
      length: 0,
      width: 0,
      height: 0,
      dimensionUnit: 'cm',
      packageType: 'Box'
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);

    try {
      // Generate tracking ID if not provided
      const trackingId = formData.trackingId || `SHP${Date.now()}`;
      
      const eventData = {
        id: Date.now().toString(),
        trackingId,
        status: 'created' as const,
        location: formData.origin,
        description: formData.description || `Package created: ${formData.packageDetails.packageType} (${formData.packageDetails.weight}${formData.packageDetails.weightUnit})`,
        timestamp: new Date()
      };

      // Submit to blockchain
      const blockchainResult = await submitToBlockchain(eventData);
      
      const completeEvent: ShipmentEvent = {
        ...eventData,
        transactionHash: blockchainResult.transactionHash,
        blockNumber: blockchainResult.blockNumber
      };

      onShipmentCreated(completeEvent);
      
      setResult({
        type: 'success',
        message: 'Shipment created successfully and recorded on blockchain',
        transactionHash: blockchainResult.transactionHash,
        trackingId
      });

      // Reset form
      setFormData({
        trackingId: '',
        origin: '',
        destination: '',
        carrier: '',
        description: '',
        packageDetails: {
          weight: 0,
          weightUnit: 'kg',
          length: 0,
          width: 0,
          height: 0,
          dimensionUnit: 'cm',
          packageType: 'Box'
        }
      });

    } catch (error) {
      setResult({
        type: 'error',
        message: 'Failed to create shipment. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const packageTypes = ['Box', 'Pallet', 'Envelope', 'Crate'] as const;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">BlockShip Logistics</h1>
              <p className="text-sm text-gray-500">Create New Shipment</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => window.ethereum?.request({ method: 'eth_requestAccounts' })}
              className="px-4 py-2 bg-amber-100 text-amber-700 border border-amber-300 hover:bg-amber-200 rounded-lg flex items-center space-x-1.5 text-sm font-medium transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="M19 7V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2" />
                <path d="M1 7h22v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7Z" />
                <path d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
              </svg>
              <span>Connect Wallet</span>
            </button>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{userName}</p>
              <p className="text-xs text-blue-600 font-medium">Shipper</p>
            </div>
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-700">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Package className="h-6 w-6 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Create New Shipment</h2>
                <p className="text-sm text-gray-500">Enter shipment and package details to create a blockchain-verified record</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Shipment Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Package className="h-5 w-5 mr-2 text-blue-600" />
                Shipment Information
              </h3>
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
                    placeholder="e.g., FedEx, UPS, DHL"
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
                    placeholder="e.g., New York, NY"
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
                    placeholder="e.g., Los Angeles, CA"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              <div className="mt-4">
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
            </div>

            {/* Package Details */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Box className="h-5 w-5 mr-2 text-blue-600" />
                Package Details
              </h3>
              
              {/* Weight */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <Scale className="h-4 w-4 mr-1 text-gray-500" />
                    Weight *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.packageDetails.weight || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      packageDetails: {
                        ...formData.packageDetails,
                        weight: parseFloat(e.target.value) || 0
                      }
                    })}
                    placeholder="e.g., 5.2"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isLoading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Weight Unit *
                  </label>
                  <select
                    value={formData.packageDetails.weightUnit}
                    onChange={(e) => setFormData({
                      ...formData,
                      packageDetails: {
                        ...formData.packageDetails,
                        weightUnit: e.target.value as 'kg' | 'lbs'
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isLoading}
                    required
                  >
                    <option value="kg">Kilograms (kg)</option>
                    <option value="lbs">Pounds (lbs)</option>
                  </select>
                </div>
              </div>

              {/* Dimensions */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Ruler className="h-4 w-4 mr-1 text-gray-500" />
                  Dimensions (L × W × H) *
                </label>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
                  <div>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.packageDetails.length || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        packageDetails: {
                          ...formData.packageDetails,
                          length: parseFloat(e.target.value) || 0
                        }
                      })}
                      placeholder="Length"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.packageDetails.width || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        packageDetails: {
                          ...formData.packageDetails,
                          width: parseFloat(e.target.value) || 0
                        }
                      })}
                      placeholder="Width"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.packageDetails.height || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        packageDetails: {
                          ...formData.packageDetails,
                          height: parseFloat(e.target.value) || 0
                        }
                      })}
                      placeholder="Height"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div>
                    <select
                      value={formData.packageDetails.dimensionUnit}
                      onChange={(e) => setFormData({
                        ...formData,
                        packageDetails: {
                          ...formData.packageDetails,
                          dimensionUnit: e.target.value as 'cm' | 'in'
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isLoading}
                      required
                    >
                      <option value="cm">Centimeters (cm)</option>
                      <option value="in">Inches (in)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Package Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Package Type *
                </label>
                <select
                  value={formData.packageDetails.packageType}
                  onChange={(e) => setFormData({
                    ...formData,
                    packageDetails: {
                      ...formData.packageDetails,
                      packageType: e.target.value as PackageDetails['packageType']
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={isLoading}
                  required
                >
                  {packageTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={isLoading || !formData.origin || !formData.destination || !formData.carrier || !formData.packageDetails.weight}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 text-lg font-medium"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Creating Shipment...</span>
                  </>
                ) : (
                  <>
                    <Package className="h-5 w-5" />
                    <span>Create Shipment</span>
                  </>
                )}
              </button>
            </div>

            {/* Result */}
            {result && (
              <div className={`p-6 rounded-lg border ${
                result.type === 'success' 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-start space-x-3">
                  {result.type === 'success' ? (
                    <CheckCircle className="h-6 w-6 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-6 w-6 text-red-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className={`text-lg font-medium ${
                      result.type === 'success' ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {result.message}
                    </p>
                    {result.trackingId && (
                      <div className="mt-3 p-3 bg-green-100 rounded-lg">
                        <p className="text-sm text-green-700 font-medium">Tracking ID:</p>
                        <p className="text-lg font-mono text-green-800">{result.trackingId}</p>
                      </div>
                    )}
                    {result.transactionHash && (
                      <div className="mt-3">
                        <p className="text-sm text-green-600 font-medium">Blockchain Transaction:</p>
                        <p className="text-sm font-mono text-green-800 break-all">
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
      </main>
    </div>
  );
};

export default CreateShipmentPage;