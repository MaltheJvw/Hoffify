// Defines the structure of an artist object returned from Navidrome
export type Artist = {
  id: string;
  name: string;
  albumCount: number;
};

// Defines the structure of an album object returned from Navidrome
export type Album = {
  id: string;
  name: string;
  artist: string;
  artistId: string;
  coverArt: string;
  songCount: number;
  year: number;
};

// Defines the structure of a song object returned from Navidrome
export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumId: string;
  coverArt: string;
  duration: number;
};

// Local type: login info needed to authenticate every API call
type Credentials = {
  serverUrl: string;
  username: string;
  password: string;
};

// Builds a full URL for a Subsonic API call
// Every request to Navidrome requires username, password, version and format — this handles that automatically
function buildUrl(
  credentials: Credentials,
  endpoint: string,
  extraParams: Record<string, string> = {}, // Optional extra parameters, eg. { id: "123" }
): string {
  const { serverUrl, username, password } = credentials;

  // URLSearchParams automatically encodes special characters in the URL
  const params = new URLSearchParams({
    u: username,
    p: password,
    v: "1.16.1", // Subsonic API version
    c: "hoffify", // App name — identifies our app to the server
    f: "json", // Response format — we want JSON not XML
    ...extraParams, // Spread any extra params (eg. song id, artist id)
  });

  // returns this finalised url http://100.65.37.82:4533/rest/getArtists?u=test_malthe&p=hemligt&v=1.16.1&c=hoffify&f=json
  return `${serverUrl}${endpoint}?${params.toString()}`;
}

// Fetches all artists from Navidrome
export async function getArtists(credentials: Credentials): Promise<Artist[]> {
  const url = buildUrl(credentials, "/rest/getArtists");
  const response = await fetch(url);
  const data = await response.json();

  // Navidrome groups artists by first letter
  const indices = data["subsonic-response"].artists.index;
  // FlatMap flattens them into one list
  return indices.flatMap((index: any) => index.artist);
}

// Fetches all albums from a specific artist
export async function getAlbums(
  credentials: Credentials,
  artistId: string, // The id of the artist we want albums from
): Promise<Album[]> {
  const url = buildUrl(credentials, "/rest/getArtist", { id: artistId });
  const response = await fetch(url);
  const data = await response.json();

  return data["subsonic-response"].artist.album;
}

// Fetches all songs from a specific album
export async function getSongs(
  credentials: Credentials,
  albumId: string, // The id of the album we want songs from
): Promise<Song[]> {
  const url = buildUrl(credentials, "/rest/getAlbum", { id: albumId });
  const response = await fetch(url);
  const data = await response.json();

  return data["subsonic-response"].album.song;
}

// Returns a stream URL for a song: used by the player to play audio directly from Navidrome
export function getStreamUrl(credentials: Credentials, songId: string): string {
  return buildUrl(credentials, "/rest/stream", { id: songId });
}
