const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API_ROOT = "https://api.spotify.com/v1";

export async function getAccessToken({ clientId, clientSecret, refreshToken }) {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
  });
  if (!response.ok) throw new Error(`Spotify token refresh failed: ${response.status}`);
  const { access_token: accessToken } = await response.json();
  if (!accessToken) throw new Error("Spotify token refresh returned no access token.");
  return accessToken;
}

async function spotifyGet(path, accessToken) {
  const response = await fetch(`${API_ROOT}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 204) return null;
  if (!response.ok) throw new Error(`Spotify ${path} failed: ${response.status}`);
  return response.json();
}

export async function fetchListening(accessToken) {
  const current = await spotifyGet("/me/player/currently-playing", accessToken);
  if (current?.is_playing && current.item?.type === "track") {
    return { track: current.item, isPlaying: true };
  }
  const recent = await spotifyGet("/me/player/recently-played?limit=1", accessToken);
  const track = recent?.items?.[0]?.track;
  return track ? { track, isPlaying: false } : null;
}
