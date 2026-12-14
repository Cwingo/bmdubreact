import { beforeEach, expect, test, vi } from "vitest";
import {
  API_BASE,
  fetchBuilds,
  fetchStats,
  fetchParts,
  imageUrl,
  displayImage,
  createBuild,
  createPart,
  updateEntry,
  deleteEntry,
} from "./api";
import { rememberKey, ownerKey, forgetKey } from "./ownership";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  window.localStorage.clear();
});
const reply = (data, status = 200) =>
  global.fetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  });

test("registry stats preserve zero builds and missing horsepower", async () => {
  const stats = {
    totalBuilds: 0,
    publishedThisWeek: 0,
    averageTopTenWhp: null,
  };
  reply(stats);
  expect(await fetchStats()).toEqual(stats);
  expect(global.fetch.mock.calls[0][0]).toBe(API_BASE + "/stats");
});
test("missing stats fields and service outages cannot masquerade as live results", async () => {
  reply({});
  await expect(fetchStats()).rejects.toThrow();
  reply({ error: "unavailable" }, 503);
  await expect(fetchStats()).rejects.toThrow();
});
test("both lists reject malformed data and normalize local and external photos", async () => {
  reply([
    { id: "abc", bg: "/images/g80.png", images: [{ src: "/images/g80.png" }] },
  ]);
  expect((await fetchBuilds())[0]).toMatchObject({
    image: import.meta.env.BASE_URL.replace(/\/$/, "") + "/archive/g80.webp",
    originalImage: API_BASE + "/images/g80.png",
  });
  expect(displayImage("/images/new-photo.png")).toBe(
    API_BASE + "/images/new-photo.png",
  );
  expect(displayImage("https://media.example.com/images/g80.png")).toBe(
    "https://media.example.com/images/g80.png",
  );
  reply({ items: [{ image: "https://media.example.com/car.jpg" }] });
  expect((await fetchParts())[0].image).toBe(
    "https://media.example.com/car.jpg",
  );
  reply({});
  await expect(fetchBuilds()).rejects.toThrow();
  reply({ items: {} });
  await expect(fetchParts()).rejects.toThrow();
  expect(imageUrl("file:///local-photo.png")).toBe("");
  expect(imageUrl("images/../other")).toBe("");
});
test("mutation errors preserve field validation; writes send JSON and the owner key only when editing", async () => {
  reply({ ok: false, errors: [{ field: "car", message: "Required" }] }, 400);
  await expect(createBuild({})).rejects.toMatchObject({
    validationErrors: [{ field: "car", message: "Required" }],
  });
  reply({ ok: true, item: { _id: "one" }, editToken: "a".repeat(43) }, 201);
  await createPart({ name: "Intake" });
  expect(global.fetch.mock.calls[1][1].headers).not.toHaveProperty(
    "X-Edit-Token",
  );
  reply({ ok: true, item: {} });
  await updateEntry("parts", "one", "test-key", { name: "Intake" });
  expect(global.fetch.mock.calls[2][1]).toMatchObject({
    method: "PUT",
    headers: { "X-Edit-Token": "test-key" },
  });
  reply({ ok: true, item: {} });
  await deleteEntry("builds", "two", "test-key");
  expect(global.fetch.mock.calls[3][1]).toMatchObject({
    method: "DELETE",
    headers: { "X-Edit-Token": "test-key" },
  });
});
test("a duplicate part response carries the conflict code without exposing arbitrary server text", async () => {
  reply({ ok: false, code: "DUPLICATE_PART", error: "internal details" }, 409);
  await expect(createPart({})).rejects.toMatchObject({
    status: 409,
    code: "DUPLICATE_PART",
    message: "The registry could not complete the request.",
  });
});
test("private editing keys are scoped to a record and removed after deletion", () => {
  expect(rememberKey("parts", "one", "invalid")).toBe(false);
  const token = "A".repeat(43);
  expect(rememberKey("parts", "one", token)).toBe(true);
  expect(ownerKey("parts", "one")).toBe(token);
  expect(ownerKey("builds", "one")).toBe("");
  forgetKey("parts", "one");
  expect(ownerKey("parts", "one")).toBe("");
});
