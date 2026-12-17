// Where Taurus Holdings runs. Over Tailscale the workspace is served at /ctl/ui on the
// Mac's https address; on the Mac itself it's the :5173 dev server. Override with VITE_TAURUS_URL.
export function taurusUrlFor(loc, env = {}) {
  const set = env.VITE_TAURUS_URL;
  if (set) return set.replace(/\/+$/, "");
  if (loc.hostname.endsWith(".ts.net")) return `https://${loc.hostname}/ctl/ui`;
  return `${loc.protocol}//${loc.hostname}:5173`;
}

// The workspace address that signs this app in. A copy running on localhost (your laptop's
// dev server, say) asks to be sent back to itself rather than to the Mac's copy.
export function signInUrlFor(taurusUrl, appKey, loc) {
  const base = `${taurusUrl}/workspace/open/${appKey}`;
  const local = loc.hostname === "localhost" || loc.hostname === "127.0.0.1";
  return local ? `${base}?return=${encodeURIComponent(loc.origin)}` : base;
}
