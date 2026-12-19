import React, { createContext, useContext, useState } from 'react';
import type { UserRole } from '../types';

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  roleName: string;
  permissions: {
    canStartCompleteTasks: boolean;
    canLogDelays: boolean;
    canViewAnalytics: boolean;
    canGenerateReports: boolean;
    canManageSettings: boolean;
  };
}

const ROLE_NAMES: Record<UserRole, string> = {
  MANAGER: 'Airport Operations Manager',
  STAFF: 'Ground Operations Staff',
  COORDINATOR: 'Airline / Flight Coordinator',
  ADMIN: 'System Administrator',
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('MANAGER');

  const permissions = {
    canStartCompleteTasks: role === 'MANAGER' || role === 'STAFF' || role === 'ADMIN',
    canLogDelays: role === 'MANAGER' || role === 'STAFF' || role === 'COORDINATOR' || role === 'ADMIN',
    canViewAnalytics: role === 'MANAGER' || role === 'COORDINATOR' || role === 'ADMIN',
    canGenerateReports: role === 'MANAGER' || role === 'COORDINATOR' || role === 'ADMIN',
    canManageSettings: role === 'ADMIN',
  };

  return (
    <RoleContext.Provider
      value={{
        role,
        setRole,
        roleName: ROLE_NAMES[role],
        permissions,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
};
