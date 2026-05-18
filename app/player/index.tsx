import { usePlayerStore } from "@/store/player-store";
import { Ionicons } from "@expo/vector-icons";
import { Accelerometer } from "expo-sensors";
import { useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

// Player screen — shows the current song and playback controls
export default function PlayerScreen() {
  // Get everything we need from the global player state
  const { queue, currentIndex, isPlaying, togglePlayPause, next, previous } =
    usePlayerStore();

  // The song we are currently on
  const currentSong = queue[currentIndex];

  // Shake to skip — listens to the accelerometer and calls next() when shaken
  useEffect(() => {
    Accelerometer.setUpdateInterval(300); // Check for shake every 300ms

    let lastShake = 0; // Tracks when the last shake happened — prevents skipping multiple songs at once

    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      // Calculate the total force of movement across all three axes
      const acceleration = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();

      // Only count as a shake if strong enough and at least 1 second since last shake
      if (acceleration > 1.8 && now - lastShake > 1000) {
        lastShake = now;
        next(); // Skip to next song
      }
    });

    // Stop listening when the screen closes
    return () => subscription.remove();
  }, []);

  // Show message if no song is loaded yet
  if (!currentSong) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>No song selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Show current song title and artist */}
      <Text style={styles.title}>{currentSong.title}</Text>
      <Text style={styles.artist}>{currentSong.artist}</Text>

      {/* Playback controls */}
      <View style={styles.controls}>
        {/* Previous button */}
        <TouchableOpacity style={styles.button} onPress={previous}>
          <Ionicons name="play-skip-back" size={32} color="#fff" />
        </TouchableOpacity>

        {/* Play/pause button — shifts icon slightly right when paused to center the play icon visually */}
        <TouchableOpacity
          style={[styles.playButton, !isPlaying && { paddingLeft: 4 }]}
          onPress={togglePlayPause}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={40}
            color="#fff"
          />
        </TouchableOpacity>

        {/* Next button */}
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
    backgroundColor: "#C4622D", // Terracotta color
    width: 80,
    height: 80,
    borderRadius: 40, // Makes it a circle
    justifyContent: "center",
    alignItems: "center",
  },
});
