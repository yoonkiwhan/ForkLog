// Sign-in comes from Taurus Holdings. Its workspace sends you here with its token
// in the address's #fragment (never sent to a server); we keep it in localStorage.

const APP_KEY = "forklog";
const TOKEN_KEY = "taurus_app_token";
const { protocol, hostname } = window.location;

// Where Taurus Holdings runs. Override with VITE_TAURUS_URL (for example your Tailscale address).
export const TAURUS_URL = (import.meta.env.VITE_TAURUS_URL || `${protocol}//${hostname}:5173`).replace(/\/+$/, "");

// Read a token handed over in the address, then remove it from the address bar and history.
export function takeTokenFromUrl() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("taurus_token");
  if (!token) return null;
  localStorage.setItem(TOKEN_KEY, token);
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  return token;
}

export const storedToken = () => localStorage.getItem(TOKEN_KEY);

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Send the browser to Taurus Holdings, which signs you in and sends you back with a token.
export function goToSignIn() {
  clearToken();
  window.location.replace(`${TAURUS_URL}/workspace/open/${APP_KEY}`);
}

export function goToWorkspace() {
  clearToken();
  window.location.assign(`${TAURUS_URL}/workspace`);
}
