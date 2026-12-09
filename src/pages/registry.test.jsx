import { beforeEach, expect, test, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { filterBuilds } from "./ExplorePage";
import { rankedBuilds } from "./LeaderboardPage";
import HomePage from "./HomePage";
import ExplorePage from "./ExplorePage";
import PartsPage from "./PartsPage";
import { archivedBuilds, archivedParts } from "../lib/garage";
const wrap = (el) => render(<MemoryRouter>{el}</MemoryRouter>);
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  window.localStorage.clear();
});
const reply = (data, status = 200) =>
  fetch.mockResolvedValueOnce({
    ok: status === 200,
    status,
    json: async () => data,
  });
test("search, tags and rank order match real archived records", () => {
  const original = archivedBuilds.map((b) => b.id);
  expect(
    filterBuilds(archivedBuilds, "STEALTH", "E50", "Newest").map((b) => b.id),
  ).toEqual(["g30-540i"]);
  expect(filterBuilds(archivedBuilds, "", "All", "Power")[0].whp).toBe(710);
  expect(
    rankedBuilds([...archivedBuilds, { sixty130: 0 }], "sixty130")[0].sixty130,
  ).toBe(7.2);
  expect(archivedBuilds.map((b) => b.id)).toEqual(original);
});
test("homepage shows live metrics and distinguishable archive figures on failure and retries", async () => {
  reply({}, 503);
  wrap(<HomePage />);
  await screen.findByText("Live totals unavailable.");
  expect(screen.getByText("Archived builds")).toBeInTheDocument();
  reply({ totalBuilds: 28, publishedThisWeek: 0, averageTopTenWhp: null });
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await screen.findByText("Registered builds");
  const telemetry = screen.getByRole("region", { name: "By the numbers" });
  expect(within(telemetry).getByText("28")).toBeVisible();
  expect(within(telemetry).getByText("0")).toBeVisible();
  expect(within(telemetry).getByText("No data")).toBeVisible();
  expect(screen.queryByText("Archived builds")).not.toBeInTheDocument();
});
test("an empty live build list remains empty and filters clear", async () => {
  reply([]);
  wrap(<ExplorePage />);
  await screen.findByText("The garage is open");
  expect(screen.queryByText("6 builds in the archive")).not.toBeInTheDocument();
});
test("parts fall back to searchable originals without edit or delete controls", async () => {
  reply({}, 503);
  wrap(<PartsPage />);
  await screen.findByText(/Live registry unavailable/);
  expect(archivedParts).toHaveLength(10);
  expect(screen.queryByText("Delete")).not.toBeInTheDocument();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "wagner" },
  });
  await waitFor(() => expect(screen.getByText("1 part")).toBeVisible());
  expect(screen.getByRole("heading", { name: "Intercooler" })).toBeVisible();
});
