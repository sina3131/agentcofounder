import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App.js";

beforeEach(() => {
  localStorage.clear();
});

describe("seed product shell", () => {
  it("shows an empty collection and adds a labelled record", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "No records yet" })).toBeInTheDocument();

    await user.type(screen.getByLabelText("Label"), "Alpha");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "No records yet" })).not.toBeInTheDocument();
  });

  it("shows a field error and does not add a blank record", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Label is required.");
    expect(screen.getByRole("heading", { name: "No records yet" })).toBeInTheDocument();
  });
});
