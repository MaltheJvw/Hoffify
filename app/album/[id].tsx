import { useAuth } from "@/hooks/use-auth";
import type { Song } from "@/services/subsonic";
import { getSongs } from "@/services/subsonic";
import { usePlayerStore } from "@/store/player-store";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AlbumScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { credentials } = useAuth();
  const router = useRouter();
  const { setQueue } = usePlayerStore();
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!credentials) return;

    const fetchSongs = async () => {
      try {
        const data = await getSongs(credentials, id);
        setSongs(data);
      } catch (e) {
        console.error("Failed to fetch songs:", e);
        setError("Could not load songs");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSongs();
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
        data={songs}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => {
              setQueue(songs, index, credentials!); // Stores the whole album in the player-store state
              router.push("/player"); // redirect to the player
            }}
          >
            <Text style={styles.songTitle}>{item.title}</Text>
            <Text style={styles.songInfo}>
              {item.artist} · {Math.floor(item.duration / 60)}:
              {String(item.duration % 60).padStart(2, "0")}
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
  songTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  songInfo: {
    color: "#999",
    fontSize: 13,
    marginTop: 2,
  },
});
