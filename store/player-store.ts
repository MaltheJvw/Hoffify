// Audio handles all sound playback on the device
import { Audio } from "expo-av";
import { create } from "zustand";
// Used to build the stream URL for a song
import type { Song } from "@/services/subsonic";
import { getStreamUrl } from "@/services/subsonic";

type Credentials = {
  serverUrl: string;
  username: string;
  password: string;
};

// Defines what data the player state holds
type PlayerState = {
  queue: Song[]; // The full list of songs (the whole album)
  currentIndex: number; // Which song we are on (0 = first song)
  isPlaying: boolean; // Is the player playing or paused?
  sound: Audio.Sound | null; // The actual sound object that plays audio
  credentials: Credentials | null; // Copy of login info — needed to build stream URLs
};

// Defines what functions the player state holds
type PlayerActions = {
  setQueue: (
    songs: Song[],
    startIndex: number,
    credentials: Credentials,
  ) => Promise<void>; // Start playing an album
  next: () => Promise<void>; // Skip to next song
  previous: () => Promise<void>; // Go back to previous song
  togglePlayPause: () => Promise<void>; // Pause or resume
  loadAndPlay: (streamUrl: string) => Promise<void>; // Load and play a specific stream URL
};

// Creates the global player state
// set → update state, get → read current state from inside a function
export const usePlayerStore = create<PlayerState & PlayerActions>(
  (set, get) => ({
    // Initial values
    queue: [],
    currentIndex: 0,
    isPlaying: false,
    sound: null,
    credentials: null,

    // Called when user taps a song in album screen — sets up the queue and starts playing
    setQueue: async (songs, startIndex, credentials) => {
      // If a song is already playing, unload it before starting new queue
      const { sound: currentSound } = get();
      if (currentSound) {
        await currentSound.unloadAsync();
      }

      // Save the full album, which song to start on, and credentials in state
      set({
        queue: songs,
        currentIndex: startIndex,
        isPlaying: false,
        sound: null,
        credentials,
      });

      // Start playing the selected song
      await get().loadAndPlay(getStreamUrl(credentials, songs[startIndex].id));
    },

    // Skip to the next song in the queue
    next: async () => {
      const { queue, currentIndex, credentials } = get();
      if (!credentials) return;
      // Only go forward if we are not already on the last song
      if (currentIndex < queue.length - 1) {
        const newIndex = currentIndex + 1;
        set({ currentIndex: newIndex });
        // Load and play the next song
        await get().loadAndPlay(getStreamUrl(credentials, queue[newIndex].id));
      }
    },

    // Go back to the previous song in the queue
    previous: async () => {
      const { queue, currentIndex, credentials } = get();
      if (!credentials) return;
      // Only go back if we are not already on the first song
      if (currentIndex > 0) {
        const newIndex = currentIndex - 1;
        set({ currentIndex: newIndex });
        // Load and play the previous song
        await get().loadAndPlay(getStreamUrl(credentials, queue[newIndex].id));
      }
    },

    // Pause or resume the current song
    togglePlayPause: async () => {
      const { sound, isPlaying } = get();
      // Do nothing if no song is loaded
      if (!sound) return;

      if (isPlaying) {
        await sound.pauseAsync(); // Pause the song
        set({ isPlaying: false });
      } else {
        await sound.playAsync(); // Resume the song
        set({ isPlaying: true });
      }
    },

    // Loads a stream URL and starts playing it
    loadAndPlay: async (streamUrl: string) => {
      // Stop and unload the current song before loading a new one
      const { sound: currentSound } = get();
      if (currentSound) {
        try {
          await currentSound.stopAsync(); // Stop playback
        } catch (e) {
          // Sound may already be unloaded — ignore the error
        }
        await currentSound.unloadAsync(); // Free up memory
      }

      // Create a new sound object from the stream URL and start playing immediately
      const { sound } = await Audio.Sound.createAsync(
        { uri: streamUrl }, // The stream URL from Navidrome
        { shouldPlay: true }, // Start playing right away
      );

      // Save the new sound object and update playing state
      set({ sound, isPlaying: true });
    },
  }),
);
