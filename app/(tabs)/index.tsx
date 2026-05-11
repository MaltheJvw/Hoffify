import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "@/hooks/use-auth";
import { getArtists } from "@/services/subsonic";
import type { Artist } from "@/services/subsonic";

export default function HomeScreen() {
  const { credentials } = useAuth();
  const router = useRouter();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!credentials) return;

    const fetchArtists = async () => {
      try {
        const data = await getArtists(credentials);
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
      <FlatList
        data={artists}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push(`/artist/${item.id}`)}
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
