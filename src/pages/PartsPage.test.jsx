import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, test, vi } from "vitest";
import { rememberKey } from "../lib/ownership";
import PartsPage from "./PartsPage";

const part = (_id, name, category) => ({
  _id,
  name,
  category,
  brand: "BBS",
  price: 0,
  image: "https://example.com/part.jpg",
});
const response = (data) => ({ ok: true, status: 200, json: async () => data });
const reply = (data) => fetch.mockResolvedValueOnce(response(data));
const renderPage = () =>
  render(
    <MemoryRouter>
      <PartsPage />
    </MemoryRouter>,
  );
const own = (p) => rememberKey("parts", p._id, "A".repeat(43));
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  window.localStorage.clear();
});

test("one category option includes casing and whitespace variants without changing entry labels", async () => {
  const rows = [
    part("bb1", "Street pads", "Brake Systems"),
    part("bb2", "Rear rotors", " brake   SYSTEMS "),
    part("bb3", "Spring kit", "Suspension"),
  ];
  reply({ items: rows });
  renderPage();
  await screen.findByText("3 parts");
  const category = screen.getByRole("combobox", { name: "Category" });
  expect(within(category).getAllByRole("option")).toHaveLength(3);
  fireEvent.change(category, { target: { value: "brake systems" } });
  expect(screen.getByText("2 parts")).toBeVisible();
  expect(screen.getByRole("heading", { name: "Rear rotors" })).toBeVisible();
  expect(
    screen.queryByRole("heading", { name: "Spring kit" }),
  ).not.toBeInTheDocument();
  expect(
    within(
      screen.getByRole("heading", { name: "Rear rotors" }).closest("article"),
    ).getByText("brake SYSTEMS"),
  ).toBeInTheDocument();
});

test("a live-only filter survives the archive during refresh and resets if its last part is gone", async () => {
  const last = part("refresh-last", "Water tank", "Water injection");
  const survivor = part("refresh-keep", "Wheel stud", "Wheels");
  own(last);
  reply({ items: [last, survivor] });
  renderPage();
  await screen.findByRole("heading", { name: "Water tank" });
  const category = screen.getByRole("combobox", { name: "Category" });
  fireEvent.change(category, { target: { value: "water injection" } });
  vi.stubGlobal("confirm", () => true);
  reply({ ok: true });
  let finishRefresh;
  fetch.mockReturnValueOnce(
    new Promise((resolve) => {
      finishRefresh = resolve;
    }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  await screen.findByText(/Connecting to the live registry/);
  expect(category).toHaveValue("water injection");
  await act(async () => {
    finishRefresh(response({ items: [survivor] }));
  });
  expect(category).toHaveValue("");
  expect(screen.getByRole("heading", { name: "Wheel stud" })).toBeVisible();
});

test("editing disables competing owner actions, preserves the draft, and returns focus on cancel and save", async () => {
  const a = part("editor-a", "Sport pads", "Brakes"),
    b = part("editor-b", "Front rotor", "Brakes");
  own(a);
  own(b);
  reply({ items: [a, b] });
  renderPage();
  const edits = await screen.findAllByRole("button", {
    name: "Edit your part",
  });
  fireEvent.click(edits[0]);
  const name = screen.getByRole("textbox", { name: /Part name/ });
  fireEvent.change(name, { target: { value: "New pad kit" } });
  expect(edits[1]).toBeDisabled();
  expect(
    screen
      .getAllByRole("button", { name: "Delete" })
      .every((el) => el.disabled),
  ).toBe(true);
  fireEvent.click(edits[1]);
  expect(name).toHaveValue("New pad kit");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(edits[0]).toHaveFocus();
  expect(edits[1]).toBeEnabled();
  fireEvent.click(edits[0]);
  reply({ ok: true, item: a });
  reply({ items: [a, b] });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await screen.findByText("Your catalog entry was updated.");
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Add a part" })).toHaveFocus(),
  );
});
