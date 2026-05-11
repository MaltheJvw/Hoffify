import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "@/hooks/use-auth";
import { getAlbums } from "@/services/subsonic";
import type { Album } from "@/services/subsonic";

export default function ArtistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { credentials } = useAuth();
  const router = useRouter();
  const [albums, setAlbums] = useState<Album[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!credentials) return;

    const fetchAlbums = async () => {
      try {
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
  }, [credentials, id]);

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
        data={albums}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push(`/album/${item.id}`)}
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
