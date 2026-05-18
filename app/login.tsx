import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  // Fetches the login function from useAuth
  const { login } = useAuth();

  // Lokal state for hvert inputfelt — opdateres hver gang brugeren skriver noget
  const [serverUrl, setServerUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // A local state for error handeling when an input is wrong
  const [error, setError] = useState("");

  // Runs when user clicks login
  const handleLogin = async () => {
    // Checks for all boxes are filled before sending anything
    if (!serverUrl || !username || !password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      // Ping the Subsonic API to check if the login information is correct
      const response = await fetch(
        `${serverUrl.trim()}/rest/ping?u=${username.trim()}&p=${password.trim()}&v=1.16.1&c=hoffify&f=json`,
      );
      // Convert to a JavaScript object we can read
      const data = await response.json();

      if (data["subsonic-response"].status === "ok") {
        // Serveren accepted login — save information in SecureStore and Zustand
        await login(serverUrl, username, password);
      } else {
        setError("Invalid credentials");
      }
    } catch (e) {
      // Couldn't reach server — Wrong URL or no VPN connection
      setError("Could not reach server");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hoffify</Text>

      {/* Inputfelt til serveradressen */}
      <TextInput
        style={styles.input}
        placeholder="Server URL"
        placeholderTextColor="#999"
        value={serverUrl}
        onChangeText={setServerUrl} // Opdater serverUrl state hver gang brugeren skriver
        autoCapitalize="none"
        keyboardType="url"
      />
      {/* Inputfelt til brugernavn */}
      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor="#999"
        value={username}
        onChangeText={setUsername} // Opdater username state hver gang brugeren skriver
        autoCapitalize="none"
      />
      {/* Inputfelt til adgangskode — secureTextEntry skjuler det der skrives */}
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#999"
        value={password}
        onChangeText={setPassword} // Opdater password state hver gang brugeren skriver
        secureTextEntry
        autoCapitalize="none"
      />

      {/* Vis kun fejlbeskeden hvis der er en fejl */}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Login-knappen — kalder handleLogin når der trykkes */}
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 32,
    textAlign: "center",
    color: "#fff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    color: "#fff",
  },
  button: {
    backgroundColor: "#1DB954",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  error: {
    color: "red",
    marginBottom: 16,
    textAlign: "center",
  },
});
