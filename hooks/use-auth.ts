// expo-secure-store gemmer data krypteret på telefonen — ingen kan læse det uden at låse telefonen op
import * as SecureStore from "expo-secure-store";
// create bruges til at lave en Zustand global state kasse
import { create } from "zustand";

// Defines Login data structure
type Credentials = {
  serverUrl: string;
  username: string;
  password: string;
};

// Defines what data the state holds
type AuthState = {
  isLoading: boolean; // Er vi stadig ved at tjekke om brugeren er logget ind?
  credentials: Credentials | null; // Login-data — null betyder ikke logget ind
};

// Defines what functions the state holds
type AuthActions = {
  initialize: () => Promise<void>; // Check SecureStore at runtime
  login: (
    serverUrl: string,
    username: string,
    password: string,
  ) => Promise<void>; // Save login and update state
  logout: () => Promise<void>; // Delete login and update state
};

// Creates the global state with functions and data
export const useAuth = create<AuthState & AuthActions>((set) => ({
  isLoading: true,
  credentials: null, // Start as null

  // Runs from _layout.tsx when app opens— Checks for any saved login information
  initialize: async () => {
    try {
      const serverUrl = await SecureStore.getItemAsync("serverUrl");
      const username = await SecureStore.getItemAsync("username");
      const password = await SecureStore.getItemAsync("password");

      if (serverUrl && username && password) {
        set({ credentials: { serverUrl, username, password } }); // Saves data in Zustand so the whole app can use it
      }
    } catch (e) {
      console.error("SecureStore error:", e);
    } finally {
      set({ isLoading: false });
    }
  },

  // Called in login.ts, when user clicks login
  login: async (serverUrl, username, password) => {
    await SecureStore.setItemAsync("serverUrl", serverUrl);
    await SecureStore.setItemAsync("username", username);
    await SecureStore.setItemAsync("password", password);
    set({ credentials: { serverUrl, username, password } }); // Updates Zustand to let the app know you are logged in
  },

  // Called in (tabs)_layout when user clicks logout — Deletes all and sends user to login screen
  logout: async () => {
    await SecureStore.deleteItemAsync("serverUrl");
    await SecureStore.deleteItemAsync("username");
    await SecureStore.deleteItemAsync("password");
    set({ credentials: null }); // Set Credentials to null — _layout.tsx Redirects user to login screen
  },
}));
