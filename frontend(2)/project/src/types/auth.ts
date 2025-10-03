export interface User {
  id: string;
  email: string;
  name: string;
  role: 'shipper' | 'freight_forwarder' | 'customs' | 'manager';
  company?: string;
  createdAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  role: User['role'];
  company?: string;
}