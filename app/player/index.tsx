import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { usePlayerStore } from "@/store/player-store";

export default function PlayerScreen() {
  const { queue, currentIndex, isPlaying, togglePlayPause, next, previous } = usePlayerStore();

  const currentSong = queue[currentIndex];

  if (!currentSong) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>No song selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{currentSong.title}</Text>
      <Text style={styles.artist}>{currentSong.artist}</Text>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.button} onPress={previous}>
          <Text style={styles.buttonText}>Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={togglePlayPause}>
          <Text style={styles.buttonText}>{isPlaying ? "Pause" : "Play"}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={next}>
          <Text style={styles.buttonText}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  text: {
    color: "#fff",
    textAlign: "center",
  },
  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  artist: {
    color: "#999",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 48,
  },
  controls: {
    flexDirection: "row",
    gap: 16,
  },
  button: {
    backgroundColor: "#1DB954",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 32,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
