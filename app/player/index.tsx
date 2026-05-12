import { Ionicons } from "@expo/vector-icons";
import { Accelerometer } from "expo-sensors";
import { useEffect } from "react";
import { StyleSheet, TouchableOpacity, View, Text } from "react-native";
import { usePlayerStore } from "@/store/player-store";

export default function PlayerScreen() {
  const { queue, currentIndex, isPlaying, togglePlayPause, next, previous } = usePlayerStore();

  const currentSong = queue[currentIndex];

  useEffect(() => {
    Accelerometer.setUpdateInterval(300);
    let lastShake = 0;

    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      const acceleration = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();

      if (acceleration > 1.8 && now - lastShake > 1000) {
        lastShake = now;
        next();
      }
    });

    return () => subscription.remove();
  }, []);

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
          <Ionicons name="play-skip-back" size={32} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.playButton, !isPlaying && { paddingLeft: 4 }]} onPress={togglePlayPause}>
          <Ionicons name={isPlaying ? "pause" : "play"} size={40} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={next}>
          <Ionicons name="play-skip-forward" size={32} color="#fff" />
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
    alignItems: "center",
    gap: 32,
  },
  button: {
    padding: 12,
  },
  playButton: {
    backgroundColor: "#C4622D",
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
});
