// One-time helper: run locally to get a Spotify refresh token for the GitHub Action.
// Usage: SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node profile/spotify-auth.mjs
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

const PORT = 8888;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = "user-read-currently-playing user-read-recently-played";

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} before running this script.`);
  return value;
}

function authorizeUrl(clientId, state) {
  const params = new URLSearchParams({
    client_id: clientId, response_type: "code", redirect_uri: REDIRECT_URI, scope: SCOPES, state,
  });
  return `https://accounts.spotify.com/authorize?${params}`;
}

async function exchangeCode(code, clientId, clientSecret) {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI }),
  });
  if (!response.ok) throw new Error(`Token exchange failed: ${response.status} ${await response.text()}`);
  return (await response.json()).refresh_token;
}

function main() {
  const clientId = requireEnv("SPOTIFY_CLIENT_ID");
  const clientSecret = requireEnv("SPOTIFY_CLIENT_SECRET");
  const state = randomBytes(16).toString("hex");

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, REDIRECT_URI);
    if (url.pathname !== "/callback") return res.writeHead(404).end();
    if (url.searchParams.get("state") !== state) return res.writeHead(400).end("State mismatch.");
    const code = url.searchParams.get("code");
    if (!code) return res.writeHead(400).end(`Spotify returned: ${url.searchParams.get("error")}`);
    try {
      const refreshToken = await exchangeCode(code, clientId, clientSecret);
      res.end("Done. Copy the refresh token from your terminal, then close this tab.");
      console.log(`\nSPOTIFY_REFRESH_TOKEN=${refreshToken}\n`);
      console.log("Add it as a repository secret. Do not commit it.");
    } catch (error) {
      res.writeHead(500).end("Token exchange failed; see the terminal.");
      console.error(error.message);
    } finally {
      server.close();
    }
  });

  server.listen(PORT, "127.0.0.1", () => {
    console.log(`Open this URL and approve access:\n\n${authorizeUrl(clientId, state)}\n`);
  });
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
