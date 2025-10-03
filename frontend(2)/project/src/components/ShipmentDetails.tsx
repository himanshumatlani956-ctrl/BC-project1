import React from 'react';
import { Package, MapPin, Truck, Calendar } from 'lucide-react';
import { Shipment } from '../types/shipment';

interface ShipmentDetailsProps {
  shipment: Shipment;
}

const ShipmentDetails: React.FC<ShipmentDetailsProps> = ({ shipment }) => {
  const getStatusConfig = (status: Shipment['currentStatus']) => {
    switch (status) {
      case 'created':
        return { label: 'Created', color: 'bg-blue-100 text-blue-800', icon: Package };
      case 'in_transit':
        return { label: 'In Transit', color: 'bg-amber-100 text-amber-800', icon: Truck };
      case 'customs':
        return { label: 'At Customs', color: 'bg-purple-100 text-purple-800', icon: Package };
      case 'out_for_delivery':
        return { label: 'Out for Delivery', color: 'bg-orange-100 text-orange-800', icon: Truck };
      case 'delivered':
        return { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: Package };
      default:
        return { label: 'Unknown', color: 'bg-gray-100 text-gray-800', icon: Package };
    }
  };

  const statusConfig = getStatusConfig(shipment.currentStatus);
  const StatusIcon = statusConfig.icon;

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Tracking ID: {shipment.trackingId}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Created {formatDate(shipment.createdAt)}
            </p>
          </div>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
            <StatusIcon className="h-4 w-4 mr-1" />
            {statusConfig.label}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900">Origin</h4>
              <p className="text-sm text-gray-600 mt-1">{shipment.origin}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <MapPin className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900">Destination</h4>
              <p className="text-sm text-gray-600 mt-1">{shipment.destination}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="bg-amber-100 p-2 rounded-lg">
              <Truck className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900">Carrier</h4>
              <p className="text-sm text-gray-600 mt-1">{shipment.carrier}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              Shipment Progress
            </span>
          </div>
          <div className="mt-2">
            <div className="flex justify-between text-xs text-blue-700 mb-1">
              <span>Progress</span>
              <span>{shipment.events.length} events recorded</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min((shipment.events.length / 5) * 100, 100)}%` 
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShipmentDetails;