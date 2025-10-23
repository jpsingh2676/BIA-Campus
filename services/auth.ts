import { apiService } from './api';
import { secureStorage } from './storage';
import { API_ENDPOINTS, STORAGE_KEYS } from '@/constants/api';
import { User, LoginCredentials, ApiResponse } from '@/types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await apiService.post<{ user: User; token: string }>(
      API_ENDPOINTS.AUTH.LOGIN,
      credentials
    );

    if (response.success && response.data) {
      await secureStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.token);
      await secureStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data.user));
    }

    return response;
  },

  async logout(): Promise<void> {
    try {
      await apiService.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      console.log('Logout error:', error);
    } finally {
      await secureStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      await secureStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      await secureStorage.removeItem(STORAGE_KEYS.USER_DATA);
    }
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await apiService.get<User>(API_ENDPOINTS.AUTH.ME);
      if (response.success && response.data) {
        await secureStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
        return response.data;
      }
      return null;
    } catch (error) {
      console.log('Get current user error:', error);
      return null;
    }
  },

  async getStoredUser(): Promise<User | null> {
    try {
      const userData = await secureStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (userData) {
        return JSON.parse(userData);
      }
      return null;
    } catch (error) {
      console.log('Get stored user error:', error);
      return null;
    }
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await secureStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    return !!token;
  },
};
