// Per-browser identity for a no-account whiteboard.
//
// Two pieces of state live in localStorage:
//   * clientId — a random id that owns the boards created here, so a
//     shared link never lists somebody else's work;
//   * name — the display name used for presence and chat.
//
// Both survive reloads. Clearing site data starts a new identity.

const STORAGE_KEY = "whiteboard.identity.v1";
const MAX_NAME = 40;

const newId = () => {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  return `client-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

const cleanName = (name) => String(name || "").trim().slice(0, MAX_NAME);

function readStored() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.clientId !== "string" || !parsed.clientId) return null;
    return { clientId: parsed.clientId, name: cleanName(parsed.name) };
  } catch {
    return null;
  }
}

function writeStored(identity) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(identity));
  } catch {
    /* private mode / storage disabled: identity stays in memory */
  }
}

let cached = null;

/** Returns { clientId, name } for this browser, creating it on first use. */
export function getIdentity() {
  if (cached) return cached;
  const stored = readStored();
  if (stored) {
    cached = stored;
    return cached;
  }
  cached = { clientId: newId(), name: "" };
  writeStored(cached);
  return cached;
}

export function getClientId() {
  return getIdentity().clientId;
}

export function getDisplayName() {
  return getIdentity().name;
}

/** Persists the name used for presence and chat. Returns the identity. */
export function rememberName(name) {
  const identity = getIdentity();
  const next = cleanName(name);
  if (!next || next === identity.name) return identity;
  cached = { ...identity, name: next };
  writeStored(cached);
  return cached;
}

/** Test helper: forget the in-process cache (localStorage is untouched). */
export function __resetIdentityCache() {
  cached = null;
}