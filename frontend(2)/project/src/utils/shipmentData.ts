import { Shipment, ShipmentEvent } from '../types/shipment';

// Mock data for demonstration
const mockShipments: Shipment[] = [
  {
    trackingId: 'SHP001234567',
    origin: 'Shanghai, China',
    destination: 'Los Angeles, USA',
    carrier: 'Global Express',
    currentStatus: 'in_transit',
    createdAt: new Date('2024-01-15T08:30:00Z'),
    events: [
      {
        id: '1',
        trackingId: 'SHP001234567',
        status: 'created',
        location: 'Shanghai, China',
        description: 'Shipment created and ready for pickup',
        timestamp: new Date('2024-01-15T08:30:00Z'),
        transactionHash: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890',
        blockNumber: 18234567
      },
      {
        id: '2',
        trackingId: 'SHP001234567',
        status: 'in_transit',
        location: 'Pacific Ocean',
        description: 'Container loaded on vessel MV Ocean Star',
        timestamp: new Date('2024-01-16T14:20:00Z'),
        transactionHash: '0x2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890ab',
        blockNumber: 18234789
      }
    ]
  }
];

export function getShipmentByTrackingId(trackingId: string): Shipment | null {
  return mockShipments.find(shipment => 
    shipment.trackingId.toLowerCase() === trackingId.toLowerCase()
  ) || null;
}

export function getAllShipments(): Shipment[] {
  return mockShipments;
}

export function addShipmentEvent(trackingId: string, event: ShipmentEvent): void {
  const shipment = mockShipments.find(s => s.trackingId === trackingId);
  if (shipment) {
    shipment.events.push(event);
    shipment.currentStatus = event.status;
  }
}