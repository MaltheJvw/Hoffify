import { useAuth } from "@/hooks/use-auth";
import type { Artist } from "@/services/subsonic";
import { getArtists } from "@/services/subsonic";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Forsiden — vises som den første tab. Henter og viser liste af kunstnere fra Navidrome
export default function HomeScreen() {
  const { credentials } = useAuth();
  const router = useRouter();

  // local state — List of artist fetched from navidrome
  const [artists, setArtists] = useState<Artist[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  // local state — error message if something bad happens
  const [error, setError] = useState("");

  // Fetches Artists form navidrome when the main page opens
  useEffect(() => {
    if (!credentials) return;

    const fetchArtists = async () => {
      try {
        // Fetches all artists from Navidrome via Subsonic API
        const data = await getArtists(credentials);
        // Saves artists in local state so they get displayed on the screen
        setArtists(data);
      } catch (e) {
        console.error("Failed to fetch artists:", e);
        setError("Could not load artists");
      } finally {
        setIsLoading(false);
      }
    };

    fetchArtists();
  }, [credentials]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* FlatList er en performant liste — renderer kun de rækker der er synlige på skærmen */}
      <FlatList
        data={artists}
        keyExtractor={(item) => item.id} // Bruger kunstnerens unikke id som nøgle
        renderItem={({ item }) => (
          // Hver række er en knap der navigerer til kunstnerens side
          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push(`/artist/${item.id}`)} // Send kunstner-id med i URL'en
          >
            <Text style={styles.artistName}>{item.name}</Text>
            <Text style={styles.albumCount}>{item.albumCount} albums</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    paddingTop: 60,
  },
  text: {
    color: "#fff",
    textAlign: "center",
    marginTop: 20,
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  artistName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  albumCount: {
    color: "#999",
    fontSize: 13,
    marginTop: 2,
  },
});
