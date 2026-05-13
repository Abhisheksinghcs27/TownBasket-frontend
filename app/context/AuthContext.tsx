import React, { createContext, useContext, useState } from 'react';

type Role = 'buyer' | 'seller' | null;

type AuthContextType = {
  role: Role;
  userName: string;
  storeName: string;
  phone: string;
  token: string | null;
  setAsBuyer: (name: string, phone: string, token?: string) => void;
  setAsSeller: (storeName: string, phone: string, token?: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<Role>(null);
  const [userName, setUserName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [phone, setPhone] = useState('');
  const [token, setToken] = useState<string | null>(null);

  const setAsBuyer = (name: string, p: string, t?: string) => {
    setRole('buyer');
    setUserName(name);
    setPhone(p);
    if (t) setToken(t);
  };

  const setAsSeller = (store: string, p: string, t?: string) => {
    setRole('seller');
    setStoreName(store);
    setPhone(p);
    if (t) setToken(t);
  };

  const logout = () => {
    setRole(null);
    setUserName('');
    setStoreName('');
    setPhone('');
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ role, userName, storeName, phone, token, setAsBuyer, setAsSeller, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
