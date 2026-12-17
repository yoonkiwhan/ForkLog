// Where Taurus Holdings runs. Over Tailscale the workspace is served at /ctl/ui on the
// Mac's https address; on the Mac itself it's the :5173 dev server. Override with VITE_TAURUS_URL.
export function taurusUrlFor(loc, env = {}) {
  const set = env.VITE_TAURUS_URL;
  if (set) return set.replace(/\/+$/, "");
  if (loc.hostname.endsWith(".ts.net")) return `https://${loc.hostname}/ctl/ui`;
  return `${loc.protocol}//${loc.hostname}:5173`;
}
