import { StorageKeys } from "../Constants";

export const Storage = {
  // 🔹 GENERIC GET
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error("Storage get error:", error);
      return null;
    }
  },

  // 🔹 GENERIC SET
  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.error("Storage set error:", error);
    }
  },

  // 🔹 REMOVE
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error("Storage remove error:", error);
    }
  },

  // ============================
  // 🔐 ACCESS TOKEN
  // ============================

  getAccessToken(): string | null {
    return this.get(StorageKeys.ACCESS_TOKEN);
  },

  setAccessToken(token: string): void {
    this.set(StorageKeys.ACCESS_TOKEN, token);
  },

  // ============================
  // 🔄 REFRESH TOKEN
  // ============================

  getRefreshToken(): string | null {
    const token = this.get(StorageKeys.REFRESH_TOKEN);

    if (!token || token === "undefined" || token === "null") {
      return null;
    }

    return token;
  },

  setRefreshToken(token: string): void {
    this.set(StorageKeys.REFRESH_TOKEN, token);
  },

  // ============================
  // 👤 AUTH USER
  // ============================

  getAuthUser(): any | null {
    const value = this.get(StorageKeys.AUTH_USER);

    if (!value) return null;

    try {
      return JSON.parse(value);
    } catch (error) {
      console.error("AuthUser parse error:", error);
      return null;
    }
  },

  setAuthUser(user: any): void {
    this.set(StorageKeys.AUTH_USER, JSON.stringify(user));
  },

  // ============================
  // 🚪 CLEAR AUTH
  // ============================

  clearAuth(): void {
    this.remove(StorageKeys.ACCESS_TOKEN);
    this.remove(StorageKeys.REFRESH_TOKEN);
    this.remove(StorageKeys.AUTH_USER);
  },
};