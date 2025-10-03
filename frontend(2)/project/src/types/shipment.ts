export interface ShipmentEvent {
  id: string;
  trackingId: string;
  status: 'created' | 'in_transit' | 'customs' | 'out_for_delivery' | 'delivered';
  location: string;
  description: string;
  timestamp: Date;
  transactionHash: string;
  blockNumber: number;
}

export interface Shipment {
  trackingId: string;
  origin: string;
  destination: string;
  carrier: string;
  currentStatus: ShipmentEvent['status'];
  events: ShipmentEvent[];
  createdAt: Date;
}

export interface PackageDetails {
  weight: number;
  weightUnit: 'kg' | 'lbs';
  length: number;
  width: number;
  height: number;
  dimensionUnit: 'cm' | 'in';
  packageType: 'Box' | 'Pallet' | 'Envelope' | 'Crate';
}

export interface ShipmentFormData {
  trackingId: string;
  origin: string;
  destination: string;
  carrier: string;
  description: string;
  packageDetails: PackageDetails;
}

export type UserRole = 'shipper' | 'freight_forwarder' | 'customs' | 'manager';