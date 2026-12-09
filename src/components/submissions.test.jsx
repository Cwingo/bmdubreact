import { beforeEach, expect, test, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SubmitBuildForm from "./SubmitBuildForm";
import PartsPage from "../pages/PartsPage";
import { rememberKey, ownerKey } from "../lib/ownership";
const token = "t".repeat(43);
const response = (data, status = 200) =>
  fetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  });
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  window.localStorage.clear();
});
test("a failed build submission retains the draft and never claims success, then a confirmed submission saves its owner key", async () => {
  render(
    <MemoryRouter>
      <SubmitBuildForm />
    </MemoryRouter>,
  );
  const model = screen.getByLabelText(/Car \/ model/),
    owner = screen.getByLabelText(/Owner handle/),
    mods = screen.getByLabelText(/Modifications/);
  fireEvent.change(model, { target: { value: "BMW M3" } });
  fireEvent.change(owner, { target: { value: "@test" } });
  fireEvent.change(mods, { target: { value: "A prepared build" } });
  response({}, 503);
  fireEvent.click(screen.getByText("Publish build"));
  await screen.findByText(/did not confirm/);
  expect(model).toHaveValue("BMW M3");
  expect(
    screen.queryByText(/Your build was published/),
  ).not.toBeInTheDocument();
  response({ ok: true, item: { id: "sample" }, editToken: token }, 201);
  fireEvent.click(screen.getByText("Publish build"));
  await screen.findByText(/Your build was published/);
  expect(model).toHaveValue("");
  expect(ownerKey("builds", "sample")).toBe(token);
  const sent = JSON.parse(fetch.mock.calls[1][1].body);
  expect(sent).not.toHaveProperty("whp");
});
test("only the record with a saved key gets editing controls and delete honors cancellation", async () => {
  rememberKey("parts", "mine", token);
  const mine = {
    _id: "mine",
    name: "Intake",
    category: "Engine",
    price: 50,
    brand: "Example",
    image: "https://example.com/photo.jpg",
  };
  response({ items: [mine, { ...mine, _id: "theirs", name: "Other intake" }] });
  render(
    <MemoryRouter>
      <PartsPage />
    </MemoryRouter>,
  );
  await screen.findByText("Edit your part");
  expect(screen.getAllByText("Delete")).toHaveLength(1);
  const confirm = vi.fn().mockReturnValue(false);
  vi.stubGlobal("confirm", confirm);
  fireEvent.click(screen.getByText("Delete"));
  expect(fetch).toHaveBeenCalledTimes(1);
  confirm.mockReturnValue(true);
  response({ ok: true });
  response({ items: [] });
  fireEvent.click(screen.getByText("Delete"));
  await screen.findByText("Your catalog entry was deleted.");
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
  expect(fetch.mock.calls[1][1]).toMatchObject({
    method: "DELETE",
    headers: { "X-Edit-Token": token },
  });
  expect(ownerKey("parts", "mine")).toBe("");
});
