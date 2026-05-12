import { Audio } from "expo-av";
import { create } from "zustand";
import { getStreamUrl } from "@/services/subsonic";
import type { Song } from "@/services/subsonic";

type Credentials = {
  serverUrl: string;
  username: string;
  password: string;
};

type PlayerState = {
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  sound: Audio.Sound | null;
  credentials: Credentials | null;
};

type PlayerActions = {
  setQueue: (songs: Song[], startIndex: number, credentials: Credentials) => Promise<void>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  togglePlayPause: () => Promise<void>;
  loadAndPlay: (streamUrl: string) => Promise<void>;
};

export const usePlayerStore = create<PlayerState & PlayerActions>(
  (set, get) => ({
    queue: [],
    currentIndex: 0,
    isPlaying: false,
    sound: null,
    credentials: null,

    setQueue: async (songs, startIndex, credentials) => {
      const { sound: currentSound } = get();
      if (currentSound) {
        await currentSound.unloadAsync();
      }

      set({
        queue: songs,
        currentIndex: startIndex,
        isPlaying: false,
        sound: null,
        credentials,
      });

      await get().loadAndPlay(getStreamUrl(credentials, songs[startIndex].id));
    },

    next: async () => {
      const { queue, currentIndex, credentials } = get();
      if (!credentials) return;
      if (currentIndex < queue.length - 1) {
        const newIndex = currentIndex + 1;
        set({ currentIndex: newIndex });
        await get().loadAndPlay(getStreamUrl(credentials, queue[newIndex].id));
      }
    },

    previous: async () => {
      const { queue, currentIndex, credentials } = get();
      if (!credentials) return;
      if (currentIndex > 0) {
        const newIndex = currentIndex - 1;
        set({ currentIndex: newIndex });
        await get().loadAndPlay(getStreamUrl(credentials, queue[newIndex].id));
      }
    },

    togglePlayPause: async () => {
      const { sound, isPlaying } = get();
      if (!sound) return;

      if (isPlaying) {
        await sound.pauseAsync();
        set({ isPlaying: false });
      } else {
        await sound.playAsync();
        set({ isPlaying: true });
      }
    },

    loadAndPlay: async (streamUrl: string) => {
      const { sound: currentSound } = get();
      if (currentSound) {
        try {
          await currentSound.stopAsync();
        } catch (e) {
          // sound may already be unloaded
        }
        await currentSound.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: streamUrl },
        { shouldPlay: true },
      );

      set({ sound, isPlaying: true });
    },
  }),
);
