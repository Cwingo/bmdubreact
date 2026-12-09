import { API_BASE } from "./api";
// Keys are scoped to this API and record. A memory copy also supports browsers
// with storage disabled. No credentials are sent during reads.
const sessionKeys = new Map();
const storageKey = (kind, id) =>
  "bmdub.edit.v1." + API_BASE + "." + kind + "." + id;
export function rememberKey(kind, id, token) {
  if (!id || !/^[\w-]{43}$/.test(token || "")) return false;
  const key = storageKey(kind, id);
  sessionKeys.set(key, token);
  try {
    window.localStorage.setItem(key, token);
  } catch {
    /* Current page can still manage the item. */
  }
  return true;
}
export function ownerKey(kind, id) {
  const key = storageKey(kind, id);
  try {
    return window.localStorage.getItem(key) || sessionKeys.get(key) || "";
  } catch {
    return sessionKeys.get(key) || "";
  }
}
export function forgetKey(kind, id) {
  const key = storageKey(kind, id);
  sessionKeys.delete(key);
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* Storage disabled. */
  }
}
