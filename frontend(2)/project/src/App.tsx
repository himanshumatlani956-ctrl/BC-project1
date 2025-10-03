import React, { useState, useEffect } from 'react';
import LoginForm from './components/LoginForm';
import SignupForm from './components/SignupForm';
import CreateShipmentPage from './components/CreateShipmentPage';
import { ShipmentEvent } from './types/shipment';
import { User, LoginCredentials, SignupData } from './types/auth';
import { addShipmentEvent } from './utils/shipmentData';
import { loginUser, signupUser } from './utils/auth';
import { MetaMaskProvider } from './context/MetaMaskContext';

function App() {
  // Auto-login with a demo user for testing
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: '1',
    email: 'demo@example.com',
    name: 'Demo User',
    role: 'shipper',
    company: 'Demo Company',
    createdAt: new Date()
  });
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  
  const handleLogin = async (credentials: LoginCredentials) => {
    setAuthLoading(true);
    setAuthError(null);
    
    try {
      const user = await loginUser(credentials);
      setCurrentUser(user);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignup = async (data: SignupData) => {
    setAuthLoading(true);
    setAuthError(null);
    
    try {
      const user = await signupUser(data);
      setCurrentUser(user);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Signup failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleShipmentCreated = (event: ShipmentEvent) => {
    addShipmentEvent(event.trackingId, event);
  };

  // Login forms are bypassed for testing

  return (
    <MetaMaskProvider>
      <CreateShipmentPage 
        userName={currentUser.name}
        onShipmentCreated={handleShipmentCreated}
      />
    </MetaMaskProvider>
  );
}

export default App;