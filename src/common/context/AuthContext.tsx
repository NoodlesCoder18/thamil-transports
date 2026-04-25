import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useHistory } from 'react-router-dom';
import { Entity, ApiResponse } from '../types/DataTypes';
import { PageLinks } from '../Constants';
import { useQueryClient } from '@tanstack/react-query';
import { Storage } from '../utils/Storage';
import { logoutApi } from "../api/authApi";
import { toast } from 'react-toastify';


interface AuthState {
  isAuthenticated: boolean;
  user: Entity.AuthUser | null;
  loading: boolean;
}

interface AuthContextType extends AuthState {
  login: (response: ApiResponse.Login) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });
  const history = useHistory();
  const queryClient = useQueryClient();

  useEffect(() => {
    checkAutoLogin();
  }, []);

  const checkAutoLogin = async () => {
    try {
      const user = await Storage.getAuthUser();
      if (!user) {
        setAuthState({ isAuthenticated: false, user: null, loading: false });
        return;
      }
      setAuthState({ isAuthenticated: true, user: { ...user, userType: Number(user.userType) }, loading: false });
    } catch (error) {
      console.error('Error checking auto login:', error);
      setAuthState({ isAuthenticated: false, user: null, loading: false });
    }
  };

  const login = async (response: ApiResponse.Login) => {
    const userData = response?.data;
    const user: Entity.AuthUser = {
      displayName: userData?.app_user_display_name || '',
      userType: Number(userData?.app_user_type ?? 0),
      accessToken: userData?.access_token || '',
      refreshToken: userData?.refresh_token || '',
    };

    await Storage.setAuthUser(user);
    await Storage.setAccessToken(user.accessToken);
    await Storage.setRefreshToken(user.refreshToken);
    setAuthState({ isAuthenticated: true, user, loading: false });
    history.replace(PageLinks.DASHBOARD);
  };


const logout = async () => {
  try {
    await logoutApi();
  } catch (_) {}

  toast.success('Logged out successfully');

  setTimeout(() => {
    Storage.clearAuth();
    setAuthState({ isAuthenticated: false, user: null, loading: false });
    queryClient.clear();
    history.replace(PageLinks.LOGIN);
  }, 800);
};

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
