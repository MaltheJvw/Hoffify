export type Artist = {
  id: string;
  name: string;
  albumCount: number;
};

export type Album = {
  id: string;
  name: string;
  artist: string;
  artistId: string;
  coverArt: string;
  songCount: number;
  year: number;
};

export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumId: string;
  coverArt: string;
  duration: number;
};

type Credentials = {
  serverUrl: string;
  username: string;
  password: string;
};

function buildUrl(
  credentials: Credentials,
  endpoint: string,
  extraParams: Record<string, string> = {},
): string {
  const { serverUrl, username, password } = credentials;

  const params = new URLSearchParams({
    u: username,
    p: password,
    v: "1.16.1",
    c: "hoffify",
    f: "json",
    ...extraParams,
  });

  return `${serverUrl}${endpoint}?${params.toString()}`;
}

export async function getArtists(credentials: Credentials): Promise<Artist[]> {
  const url = buildUrl(credentials, "/rest/getArtists");
  const response = await fetch(url);
  const data = await response.json();

  const indices = data["subsonic-response"].artists.index;
  return indices.flatMap((index: any) => index.artist);
}

export async function getAlbums(
  credentials: Credentials,
  artistId: string,
): Promise<Album[]> {
  const url = buildUrl(credentials, "/rest/getArtist", { id: artistId });
  const response = await fetch(url);
  const data = await response.json();

  return data["subsonic-response"].artist.album;
}

export async function getSongs(
  credentials: Credentials,
  albumId: string,
): Promise<Song[]> {
  const url = buildUrl(credentials, "/rest/getAlbum", { id: albumId });
  const response = await fetch(url);
  const data = await response.json();

  return data["subsonic-response"].album.song;
}

export function getStreamUrl(credentials: Credentials, songId: string): string {
  return buildUrl(credentials, "/rest/stream", { id: songId });
}
