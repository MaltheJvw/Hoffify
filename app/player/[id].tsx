import { Audio } from "expo-av";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "@/hooks/use-auth";
import { getStreamUrl } from "@/services/subsonic";
import type { Song } from "@/services/subsonic";

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { credentials } = useAuth();
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [song, setSong] = useState<Song | null>(null);

  useEffect(() => {
    if (!credentials) return;

    const loadAudio = async () => {
      try {
        await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

        const streamUrl = getStreamUrl(credentials, id);
        const { sound } = await Audio.Sound.createAsync(
          { uri: streamUrl },
          { shouldPlay: true },
        );

        setSound(sound);
        setIsPlaying(true);
      } catch (e) {
        console.error("Failed to load audio:", e);
      } finally {
        setIsLoading(false);
      }
    };

    loadAudio();
  }, [credentials, id]);

  useEffect(() => {
    return () => {
      sound?.unloadAsync();
    };
  }, [sound]);

  const togglePlayPause = async () => {
    if (!sound) return;

    if (isPlaying) {
      await sound.pauseAsync();
      setIsPlaying(false);
    } else {
      await sound.playAsync();
      setIsPlaying(true);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{song?.title ?? "Unknown Title"}</Text>
      <Text style={styles.artist}>{song?.artist ?? "Unknown Artist"}</Text>

      <TouchableOpacity style={styles.button} onPress={togglePlayPause}>
        <Text style={styles.buttonText}>{isPlaying ? "Pause" : "Play"}</Text>
      </TouchableOpacity>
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
  button: {
    backgroundColor: "#1DB954",
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 32,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
