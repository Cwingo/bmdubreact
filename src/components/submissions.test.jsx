import { beforeEach, expect, test, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SubmitBuildForm from "./SubmitBuildForm";
import PartsPage from "../pages/PartsPage";
import PartEditor from "./PartEditor";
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
test.each(["create", "edit"])(
  "the %s form flags repeated letters and submits the corrected draft",
  async (mode) => {
    const editing = mode === "edit";
    const onDone = vi.fn();
    if (editing) rememberKey("builds", "sample", token);
    render(
      <MemoryRouter>
        <SubmitBuildForm
          build={editing ? { id: "sample" } : undefined}
          onDone={onDone}
        />
      </MemoryRouter>,
    );
    const car = screen.getByRole("textbox", { name: /Car \/ model/ });
    const owner = screen.getByRole("textbox", { name: /Owner handle/ });
    const mods = screen.getByRole("textbox", { name: /Modifications/ });
    const publish = screen.getByRole("button", {
      name: editing ? "Save changes" : "Publish build",
    });
    fireEvent.change(car, { target: { value: "j".repeat(20) } });
    fireEvent.change(owner, { target: { value: "@d_D.dDdD" } });
    fireEvent.change(mods, { target: { value: "x x X x X" } });
    fireEvent.click(publish);
    expect(fetch).not.toHaveBeenCalled();
    expect(car).toHaveFocus();
    for (const control of [car, owner, mods]) {
      expect(control).toHaveAttribute("aria-invalid", "true");
      expect(control).toHaveAccessibleDescription(/repeated letters/i);
    }
    expect(car).toHaveValue("j".repeat(20));
    fireEvent.change(car, { target: { value: "M3" } });
    expect(car).not.toHaveAttribute("aria-invalid");
    fireEvent.click(publish);
    expect(owner).toHaveFocus();
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.change(owner, { target: { value: "@e46daily" } });
    fireEvent.change(mods, { target: { value: "stock" } });
    response(
      { ok: true, item: { id: "sample" }, editToken: token },
      editing ? 200 : 201,
    );
    fireEvent.click(publish);
    if (editing) {
      await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
    } else {
      await screen.findByText(/Your build was published/);
    }
    expect(fetch).toHaveBeenCalledTimes(1);
    const [, options] = fetch.mock.calls[0];
    expect(options.method).toBe(editing ? "PUT" : "POST");
    expect(JSON.parse(options.body)).toMatchObject({
      car: "M3",
      instagram: "@e46daily",
      mods: "stock",
    });
  },
);
test("an API validation error is associated with the input and leaves the draft intact", async () => {
  render(
    <MemoryRouter>
      <SubmitBuildForm />
    </MemoryRouter>,
  );
  const car = screen.getByRole("textbox", { name: /Car \/ model/ });
  const owner = screen.getByRole("textbox", { name: /Owner handle/ });
  const mods = screen.getByRole("textbox", { name: /Modifications/ });
  fireEvent.change(car, { target: { value: "BMW 550i" } });
  fireEvent.change(owner, { target: { value: "@e46daily" } });
  fireEvent.change(mods, { target: { value: "stock" } });
  response(
    {
      ok: false,
      errors: [{ field: "mods", message: "Check the build notes." }],
    },
    400,
  );
  fireEvent.click(screen.getByRole("button", { name: "Publish build" }));
  await screen.findByText("Check the build notes.");
  expect(mods).toHaveFocus();
  expect(mods).toHaveAccessibleDescription("Check the build notes.");
  expect(car).toHaveValue("BMW 550i");
  expect(mods).toHaveValue("stock");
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

test.each(["create", "edit"])(
  "parts %s flags each repeated-letter field and saves the corrected draft",
  async (mode) => {
    const editing = mode === "edit";
    const onDone = vi.fn();
    const image = "https://example.com/wheel.jpg";
    if (editing) rememberKey("parts", "wheel", token);
    render(
      <PartEditor
        part={editing ? { _id: "wheel" } : null}
        onDone={onDone}
        onCancel={vi.fn()}
      />,
    );
    const name = screen.getByRole("textbox", { name: "Part name" });
    const brand = screen.getByRole("textbox", { name: "Brand" });
    const category = screen.getByRole("textbox", { name: "Category" });
    const price = screen.getByRole("spinbutton", { name: "Price in USD" });
    const photo = screen.getByRole("textbox", { name: "Photo URL" });
    const save = screen.getByRole("button", {
      name: editing ? "Save changes" : "Publish part",
    });
    fireEvent.change(name, { target: { value: "JJjjJJ" } });
    fireEvent.change(brand, { target: { value: "d.D_dDd" } });
    fireEvent.change(category, { target: { value: "x x X x X" } });
    fireEvent.change(photo, { target: { value: image } });
    fireEvent.change(price, { target: { value: "163.84" } });
    fireEvent.click(save);
    expect(fetch).not.toHaveBeenCalled();
    expect(name).toHaveFocus();
    for (const control of [name, brand, category]) {
      expect(control).toHaveAttribute("aria-invalid", "true");
      expect(control).toHaveAccessibleDescription(/repeated letters/i);
    }
    fireEvent.change(name, { target: { value: "CH-R 19x8.5" } });
    expect(name).not.toHaveAttribute("aria-invalid");
    fireEvent.click(save);
    expect(brand).toHaveFocus();
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.change(brand, { target: { value: "BBS" } });
    fireEvent.change(category, { target: { value: "Wheels" } });
    response(
      { ok: true, item: { _id: "wheel" }, editToken: token },
      editing ? 200 : 201,
    );
    fireEvent.click(save);
    await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
    expect(fetch).toHaveBeenCalledTimes(1);
    const [, options] = fetch.mock.calls[0];
    expect(options.method).toBe(editing ? "PUT" : "POST");
    expect(JSON.parse(options.body)).toEqual({
      name: "CH-R 19x8.5",
      brand: "BBS",
      category: "Wheels",
      price: 163.84,
      image,
    });
    if (editing) expect(options.headers["X-Edit-Token"]).toBe(token);
    else expect(ownerKey("parts", "wheel")).toBe(token);
  },
);
test("a part save preserves the draft and associates server feedback with the rejected field", async () => {
  const onDone = vi.fn();
  const part = {
    _id: "pipe",
    name: "Chargepipe",
    brand: "VRSF",
    category: "Engine",
    price: 0,
    image: "https://example.com/pipe.jpg",
  };
  rememberKey("parts", part._id, token);
  render(<PartEditor part={part} onDone={onDone} onCancel={vi.fn()} />);
  const save = screen.getByRole("button", { name: "Save changes" });
  response(
    { ok: false, errors: [{ field: "brand", message: "Check the brand." }] },
    400,
  );
  fireEvent.click(save);
  const brand = screen.getByRole("textbox", { name: "Brand" });
  await screen.findByText("Check the brand.");
  expect(brand).toHaveFocus();
  expect(brand).toHaveAccessibleDescription("Check the brand.");
  expect(brand).toHaveValue("VRSF");
  fireEvent.change(brand, { target: { value: "OEM" } });
  expect(brand).not.toHaveAttribute("aria-invalid");
  response({}, 503);
  fireEvent.click(save);
  expect(await screen.findByRole("alert")).toHaveTextContent(/did not confirm/);
  expect(screen.getByRole("textbox", { name: "Part name" })).toHaveValue(
    "Chargepipe",
  );
  expect(brand).toHaveValue("OEM");
  expect(onDone).not.toHaveBeenCalled();
});

test.each(["create", "edit"])(
  "parts %s explains a duplicate and keeps the draft available for correction",
  async (mode) => {
    const editing = mode === "edit";
    const onDone = vi.fn();
    const item = {
      name: "Street brake pads",
      brand: "Brembo",
      category: "Brakes",
      price: 163.84,
      image: "https://example.com/pads.jpg",
    };
    if (editing) rememberKey("parts", "pads", token);
    render(
      <PartEditor
        part={editing ? { _id: "pads", ...item } : undefined}
        onDone={onDone}
      />,
    );
    const save = screen.getByRole("button", {
      name: editing ? "Save changes" : "Publish part",
    });
    const form = save.form;
    if (!editing) {
      for (const [field, value] of Object.entries(item)) {
        fireEvent.change(form.elements.namedItem(field), {
          target: { value: String(value) },
        });
      }
    }
    response(
      {
        ok: false,
        code: "DUPLICATE_PART",
        error: "This exact part is already in the catalog.",
      },
      409,
    );
    fireEvent.click(save);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /This exact part is already in the catalog/,
    );
    expect(form).toHaveFormValues(item);
    expect(save).toBeEnabled();
    expect(onDone).not.toHaveBeenCalled();
    expect(ownerKey("parts", "pads")).toBe(editing ? token : "");

    fireEvent.change(screen.getByRole("textbox", { name: "Part name" }), {
      target: { value: "Street brake pads for E46 M3" },
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    response(
      { ok: true, item: { _id: "pads" }, editToken: token },
      editing ? 200 : 201,
    );
    fireEvent.click(save);
    await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      ...item,
      name: "Street brake pads for E46 M3",
    });
  },
);
