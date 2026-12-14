import archive from "./archive.json";
export const API_BASE = (
  import.meta.env.VITE_API_URL || "https://bmdub-server.onrender.com"
).replace(/\/+$/, "");

export function imageUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  const raw = value.trim();
  if (/^(?:\/)?images\/[\w.\- /%]+$/.test(raw) && !raw.includes(".."))
    return API_BASE + "/" + raw.replace(/^\//, "");
  try {
    const url = new URL(raw);
    return ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}

const originalImages = new Set([
  ...archive.builds.map((b) => b.bg),
  ...archive.parts.map((p) => p.image),
]);
// Keep the submitted URL for editing. Only substitute an image we can match
// to the same file in BMDub’s original catalog.
export function displayImage(value) {
  const url = imageUrl(value);
  const prefix = API_BASE + "/images/";
  if (!url.startsWith(prefix)) return url;
  const path = url.slice(API_BASE.length);
  return originalImages.has(path)
    ? import.meta.env.BASE_URL.replace(/\/$/, "") +
        path.replace("/images/", "/archive/").replace(/\.png$/i, ".webp")
    : url;
}

async function request(path, options = {}) {
  const ctrl = new AbortController();
  const cancel = () => ctrl.abort();
  const external = options.signal;
  if (external?.aborted) ctrl.abort();
  else external?.addEventListener("abort", cancel, { once: true });
  const timer = setTimeout(cancel, 65000);
  try {
    const response = await fetch(API_BASE + path, {
      ...options,
      signal: ctrl.signal,
      headers: { Accept: "application/json", ...options.headers },
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || data === null || data.ok === false) {
      const error = new Error(
        response.status === 429
          ? "Too many requests. Please try again later."
          : "The registry could not complete the request.",
      );
      error.status = response.status;
      if (typeof data?.code === "string") error.code = data.code;
      error.validationErrors = Array.isArray(data?.errors) ? data.errors : [];
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timer);
    external?.removeEventListener("abort", cancel);
  }
}

export async function fetchStats(signal) {
  const value = await request("/stats", { signal });
  if (
    !Number.isInteger(value.totalBuilds) ||
    value.totalBuilds < 0 ||
    !Number.isInteger(value.publishedThisWeek) ||
    value.publishedThisWeek < 0 ||
    (value.averageTopTenWhp !== null &&
      !(
        typeof value.averageTopTenWhp === "number" &&
        Number.isFinite(value.averageTopTenWhp) &&
        value.averageTopTenWhp >= 0
      ))
  ) {
    throw new Error("Invalid registry statistics.");
  }
  return value;
}
export async function fetchBuilds(signal) {
  const list = await request("/builds", { signal });
  if (!Array.isArray(list)) throw new Error("Invalid build list.");
  return list.map((b) => ({
    ...b,
    image: displayImage(b.image || b.bg || b.images?.[0]?.src),
    originalImage: imageUrl(b.image || b.bg || b.images?.[0]?.src),
    images: Array.isArray(b.images)
      ? b.images.map((i) => ({ src: displayImage(i.src) })).filter((i) => i.src)
      : [],
    tags: Array.isArray(b.tags) ? b.tags : [],
  }));
}
export async function fetchParts(signal) {
  const { items } = await request("/parts", { signal });
  if (!Array.isArray(items)) throw new Error("Invalid parts list.");
  return items.map((p) => ({
    ...p,
    image: displayImage(p.image),
    originalImage: imageUrl(p.image),
  }));
}
export function createBuild(payload) {
  return request("/builds", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
export function createPart(payload) {
  return request("/parts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
export function updateEntry(kind, id, token, payload) {
  return request("/" + kind + "/" + encodeURIComponent(id), {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-Edit-Token": token },
    body: JSON.stringify(payload),
  });
}
export function deleteEntry(kind, id, token) {
  return request("/" + kind + "/" + encodeURIComponent(id), {
    method: "DELETE",
    headers: { "X-Edit-Token": token },
  });
}
