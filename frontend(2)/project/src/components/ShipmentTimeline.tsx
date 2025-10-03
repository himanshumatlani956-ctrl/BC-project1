import React from 'react';
import { 
  Package, 
  Truck, 
  Ship, 
  Plane, 
  Shield, 
  CheckCircle, 
  Clock,
  ExternalLink 
} from 'lucide-react';
import { ShipmentEvent } from '../types/shipment';

interface ShipmentTimelineProps {
  events: ShipmentEvent[];
}

const ShipmentTimeline: React.FC<ShipmentTimelineProps> = ({ events }) => {
  const getStatusIcon = (status: ShipmentEvent['status']) => {
    switch (status) {
      case 'created':
        return Package;
      case 'in_transit':
        return Truck;
      case 'customs':
        return Shield;
      case 'out_for_delivery':
        return Plane;
      case 'delivered':
        return CheckCircle;
      default:
        return Clock;
    }
  };

  const getStatusColor = (status: ShipmentEvent['status']) => {
    switch (status) {
      case 'created':
        return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'in_transit':
        return 'bg-amber-100 text-amber-600 border-amber-200';
      case 'customs':
        return 'bg-purple-100 text-purple-600 border-purple-200';
      case 'out_for_delivery':
        return 'bg-orange-100 text-orange-600 border-orange-200';
      case 'delivered':
        return 'bg-green-100 text-green-600 border-green-200';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    }).format(timestamp);
  };

  const formatTransactionHash = (hash: string) => {
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Shipment Timeline</h3>
        <p className="text-sm text-gray-500 mt-1">
          Blockchain-verified events in chronological order
        </p>
      </div>
      
      <div className="p-6">
        {events.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No events recorded yet</p>
          </div>
        ) : (
          <div className="space-y-6">
            {events.map((event, index) => {
              const Icon = getStatusIcon(event.status);
              const isLast = index === events.length - 1;
              
              return (
                <div key={event.id} className="relative">
                  {!isLast && (
                    <div className="absolute left-6 top-12 w-0.5 h-16 bg-gray-200" />
                  )}
                  
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-full border-2 ${getStatusColor(event.status)}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-semibold text-gray-900 capitalize">
                          {event.status.replace('_', ' ')}
                        </h4>
                        <span className="text-xs text-gray-500">
                          {formatTimestamp(event.timestamp)}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                      <p className="text-xs text-gray-500 mb-3">📍 {event.location}</p>
                      
                      <div className="bg-gray-50 rounded-lg p-3 border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-gray-700">
                            Blockchain Verification
                          </span>
                          <button className="flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800 transition-colors">
                            <ExternalLink className="h-3 w-3" />
                            <span>View on Explorer</span>
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-gray-500">Transaction:</span>
                            <p className="font-mono text-gray-800 break-all">
                              {formatTransactionHash(event.transactionHash)}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-500">Block:</span>
                            <p className="font-mono text-gray-800">
                              #{event.blockNumber.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShipmentTimeline;