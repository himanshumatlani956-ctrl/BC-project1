import { User, LoginCredentials, SignupData } from '../types/auth';

// Mock user database
const mockUsers: User[] = [
  {
    id: '1',
    email: 'sarah.chen@blockship.com',
    name: 'Sarah Chen',
    role: 'manager',
    company: 'BlockShip Logistics',
    createdAt: new Date('2024-01-01')
  },
  {
    id: '2',
    email: 'john.doe@globalexpress.com',
    name: 'John Doe',
    role: 'shipper',
    company: 'Global Express',
    createdAt: new Date('2024-01-15')
  }
];

export async function loginUser(credentials: LoginCredentials): Promise<User> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // For now, accept any email/password and return a default user
  return {
    id: '1',
    email: credentials.email,
    name: 'Demo User',
    role: 'shipper',
    company: 'Demo Company',
    createdAt: new Date()
  };
}

export async function signupUser(data: SignupData): Promise<User> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // For now, accept any signup data and return a user
  return {
    id: '1',
    email: data.email,
    name: data.name,
    role: data.role,
    company: data.company,
    createdAt: new Date()
  };
}

export function logoutUser(): void {
  // In a real app, you'd clear tokens, etc.
  localStorage.removeItem('auth_token');
}