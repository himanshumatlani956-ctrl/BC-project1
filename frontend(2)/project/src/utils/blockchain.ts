import { ShipmentEvent } from '../types/shipment';

// Mock blockchain utilities for demonstration
export function generateTransactionHash(): string {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

export function generateBlockNumber(): number {
  return Math.floor(Math.random() * 1000000) + 18000000;
}

export async function submitToBlockchain(event: Omit<ShipmentEvent, 'transactionHash' | 'blockNumber'>): Promise<{
  transactionHash: string;
  blockNumber: number;
}> {
  // Simulate blockchain transaction delay
  await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));
  
  return {
    transactionHash: generateTransactionHash(),
    blockNumber: generateBlockNumber()
  };
}