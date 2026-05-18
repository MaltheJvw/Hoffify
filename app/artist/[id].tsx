import { useAuth } from "@/hooks/use-auth";
import type { Album } from "@/services/subsonic";
import { getAlbums } from "@/services/subsonic";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// Artist screen — shows all albums from a specific artist
export default function ArtistScreen() {
  // Gets the artist id from the URL
  const { id } = useLocalSearchParams<{ id: string }>();
  const { credentials } = useAuth();
  const router = useRouter();
  const [albums, setAlbums] = useState<Album[]>([]); // Local state — list of albums fetched from Navidrome
  const [isLoading, setIsLoading] = useState(true); // Local state — are we still fetching data?
  const [error, setError] = useState(""); // Local state — error message if something goes wrong

  // Fetches albums when the screen opens
  useEffect(() => {
    if (!credentials) return;

    const fetchAlbums = async () => {
      try {
        // Fetch all albums from this artist using their id
        const data = await getAlbums(credentials, id);
        setAlbums(data);
      } catch (e) {
        console.error("Failed to fetch albums:", e);
        setError("Could not load albums");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAlbums();
  }, [credentials, id]); // Re-runs if credentials or artist id changes

  // Show loading text while fetching
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Loading...</Text>
      </View>
    );
  }

  // Show error message if something went wrong
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* FlatList renders only the rows visible on screen for better performance */}
      <FlatList
        data={albums}
        keyExtractor={(item) => item.id} // Uses album id as unique key for each row
        renderItem={({ item }) => (
          // Each row is a button that navigates to the album screen
          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push(`/album/${item.id}`)} // Pass album id in the URL
          >
            <Text style={styles.albumName}>{item.name}</Text>
            <Text style={styles.albumInfo}>
              {item.year} · {item.songCount} songs
            </Text>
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
  albumName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  albumInfo: {
    color: "#999",
    fontSize: 13,
    marginTop: 2,
  },
});
