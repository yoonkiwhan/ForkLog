import { test } from "node:test";
import assert from "node:assert/strict";
import { signInUrlFor, taurusUrlFor } from "./taurusUrl.js";

test("over Tailscale the workspace is the Mac's https address at /ctl/ui", () => {
  const loc = { protocol: "https:", hostname: "kis-mac-mini-1.taila9db49.ts.net" };
  assert.equal(taurusUrlFor(loc), "https://kis-mac-mini-1.taila9db49.ts.net/ctl/ui");
});

test("on the Mac itself the workspace is the :5173 dev server", () => {
  assert.equal(taurusUrlFor({ protocol: "http:", hostname: "localhost" }), "http://localhost:5173");
});

test("VITE_TAURUS_URL wins, without a trailing slash", () => {
  const loc = { protocol: "https:", hostname: "x.ts.net" };
  assert.equal(taurusUrlFor(loc, { VITE_TAURUS_URL: "https://example.test/ui/" }), "https://example.test/ui");
});

test("a copy on localhost asks the workspace to send it back to itself", () => {
  const ws = "https://mini.example.ts.net/ctl/ui";
  assert.equal(
    signInUrlFor(ws, "market", { hostname: "localhost", origin: "http://localhost:3000" }),
    "https://mini.example.ts.net/ctl/ui/workspace/open/market?return=http%3A%2F%2Flocalhost%3A3000",
  );
  assert.equal(
    signInUrlFor(ws, "market", { hostname: "mini.example.ts.net", origin: "https://mini.example.ts.net:3000" }),
    "https://mini.example.ts.net/ctl/ui/workspace/open/market",
  );
});
