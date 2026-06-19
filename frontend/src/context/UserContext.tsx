'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface UserContextType {
  userId: string;
  setUserId: (id: string) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    const stored = localStorage.getItem('current_user_id');
    if (stored) {
      const trimmed = stored.trim();
      if (trimmed !== stored) {
        localStorage.setItem('current_user_id', trimmed);
      }
      setUserId(trimmed);
    }
  }, []);

  const handleSetUserId = (id: string) => {
    const trimmedId = id.trim();
    localStorage.setItem('current_user_id', trimmedId);
    setUserId(trimmedId);
  };

  return (
    <UserContext.Provider value={{ userId, setUserId: handleSetUserId }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
