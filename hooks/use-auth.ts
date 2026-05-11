import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

type Credentials = {
  serverUrl: string;
  username: string;
  password: string;
};

export function useAuth() {
  const [isLoading, setIsLoading] = useState(true);
  const [credentials, setCredentials] = useState<Credentials | null>(null);

  useEffect(() => {
    const loadCredentials = async () => {
      try {
        const serverUrl = await SecureStore.getItemAsync("serverUrl");
        const username = await SecureStore.getItemAsync("username");
        const password = await SecureStore.getItemAsync("password");

        if (serverUrl && username && password) {
          setCredentials({ serverUrl, username, password });
        }
      } catch (e) {
        console.error("SecureStore error:", e);
      } finally {
        setIsLoading(false);
      }
    };

    loadCredentials();
  }, []);

  const login = async (
    serverUrl: string,
    username: string,
    password: string,
  ) => {
    await SecureStore.setItemAsync("serverUrl", serverUrl);
    await SecureStore.setItemAsync("username", username);
    await SecureStore.setItemAsync("password", password);

    setCredentials({ serverUrl, username, password });
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync("serverUrl");
    await SecureStore.deleteItemAsync("username");
    await SecureStore.deleteItemAsync("password");

    setCredentials(null);
  };

  return { isLoading, credentials, login, logout };
}
