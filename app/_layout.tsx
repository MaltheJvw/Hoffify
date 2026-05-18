import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-gesture-handler";
import "react-native-reanimated";

import { useAuth } from "@/hooks/use-auth";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Root-layout — First thing that runs when opening the app
export default function RootLayout() {
  const colorScheme = useColorScheme();

  // Henter login-status og funktioner fra vores globale auth-state
  const { isLoading, credentials, initialize } = useAuth();

  // Used for routing user
  const router = useRouter();

  // Run initialize once when the app starts
  useEffect(() => {
    initialize(); // Checks SecureStore: Are there login information from last time
  }, []);

  // React to the result of initialize — redirect user based on login status
  useEffect(() => {
    if (isLoading) return;

    if (!credentials) {
      router.replace("/login"); // No Credentials - login screen
    } else {
      router.replace("/(tabs)"); // Yes Credentials - get to tabs
    }
  }, [isLoading, credentials]);

  // Loading screen, so nothing is shown while lodaing
  if (isLoading) {
    return null;
  }

  // Stack.Screen Registers which screens are allowed to exist in the app
  return (
    // ThemeProvider creates the theme
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      {/* Stack er en stak af skærme — som en bunke kort hvor øverste kort er aktiv skærm */}
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#000" },
          animation: "none",
          gestureEnabled: false,
        }}
      >
        <Stack.Screen name="(tabs)" /> {/* Tab-menuen med Player og Logout */}
        <Stack.Screen name="login" /> {/* Login-skærmen */}
        <Stack.Screen name="artist/[id]" />{" "}
        {/* Kunstner-skærm — [id] er dynamisk */}
        <Stack.Screen name="album/[id]" />{" "}
        {/* Album-skærm — [id] er dynamisk */}
        <Stack.Screen name="player/index" /> {/* Afspiller-skærmen */}
      </Stack>
      {/* Styrer farven på telefonens statusbar (ur, batteri osv.) */}
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
