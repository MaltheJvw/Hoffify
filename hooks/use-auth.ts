import * as SecureStore from "expo-secure-store";
import { create } from "zustand";

type Credentials = {
  serverUrl: string;
  username: string;
  password: string;
};

type AuthState = {
  isLoading: boolean;
  credentials: Credentials | null;
};

type AuthActions = {
  initialize: () => Promise<void>;
  login: (serverUrl: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuth = create<AuthState & AuthActions>((set) => ({
  isLoading: true,
  credentials: null,

  initialize: async () => {
    try {
      const serverUrl = await SecureStore.getItemAsync("serverUrl");
      const username = await SecureStore.getItemAsync("username");
      const password = await SecureStore.getItemAsync("password");

      if (serverUrl && username && password) {
        set({ credentials: { serverUrl, username, password } });
      }
    } catch (e) {
      console.error("SecureStore error:", e);
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (serverUrl, username, password) => {
    await SecureStore.setItemAsync("serverUrl", serverUrl);
    await SecureStore.setItemAsync("username", username);
    await SecureStore.setItemAsync("password", password);
    set({ credentials: { serverUrl, username, password } });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("serverUrl");
    await SecureStore.deleteItemAsync("username");
    await SecureStore.deleteItemAsync("password");
    set({ credentials: null });
  },
}));
