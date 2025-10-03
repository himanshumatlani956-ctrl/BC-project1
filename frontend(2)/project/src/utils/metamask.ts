import { ethers } from 'ethers';

// ABI for the ShipmentTracker contract
const shipmentTrackerABI = [
  "function createShipment(string memory _origin, string memory _destination, string memory _deliveryDetails) public",
  "function updateShipmentStatus(uint256 _id, uint8 _newStatus) public",
  "function getShipmentDetails(uint256 _id) public view returns (uint256, address, string memory, string memory, string memory, uint8, bool)"
];

// Contract address - this should be updated with the actual deployed contract address
const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // Replace with actual address

export interface MetaMaskState {
  isConnected: boolean;
  account: string | null;
  chainId: string | null;
  provider: ethers.providers.Web3Provider | null;
  signer: ethers.Signer | null;
  contract: ethers.Contract | null;
}

export const initialMetaMaskState: MetaMaskState = {
  isConnected: false,
  account: null,
  chainId: null,
  provider: null,
  signer: null,
  contract: null
};

export async function connectToMetaMask(): Promise<MetaMaskState> {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed. Please install MetaMask to use this feature.");
  }

  try {
    // Request account access
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    const account = accounts[0];
    
    // Get provider and signer
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    
    // Get network information
    const network = await provider.getNetwork();
    const chainId = `0x${network.chainId.toString(16)}`;
    
    // Create contract instance
    const contract = new ethers.Contract(CONTRACT_ADDRESS, shipmentTrackerABI, signer);
    
    return {
      isConnected: true,
      account,
      chainId,
      provider,
      signer,
      contract
    };
  } catch (error) {
    console.error("Failed to connect to MetaMask:", error);
    throw error;
  }
}

export async function createShipment(
  contract: ethers.Contract,
  origin: string,
  destination: string,
  deliveryDetails: string
): Promise<ethers.ContractTransaction> {
  try {
    const tx = await contract.createShipment(origin, destination, deliveryDetails);
    return tx;
  } catch (error) {
    console.error("Error creating shipment:", error);
    throw error;
  }
}

// Add this to window type
declare global {
  interface Window {
    ethereum: any;
  }
}