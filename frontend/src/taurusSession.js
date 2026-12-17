// Sign-in comes from Taurus Holdings. Its workspace sends you here with its token
// in the address's #fragment (never sent to a server); we keep it in localStorage.

import { signInUrlFor, taurusUrlFor } from "./taurusUrl.js";

const APP_KEY = "forklog";
const TOKEN_KEY = "taurus_app_token";

// Where Taurus Holdings runs: see taurusUrl.js.
export const TAURUS_URL = taurusUrlFor(window.location, import.meta.env);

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
  window.location.replace(signInUrlFor(TAURUS_URL, APP_KEY, window.location));
}

export function goToWorkspace() {
  clearToken();
  window.location.assign(`${TAURUS_URL}/workspace`);
}
