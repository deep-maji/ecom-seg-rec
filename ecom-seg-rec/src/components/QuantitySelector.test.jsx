import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import QuantitySelector from "./QuantitySelector.jsx";

function QuantityHarness() {
  const [quantity, setQuantity] = useState(1);

  return (
    <QuantitySelector
      label="Desk Lamp"
      value={quantity}
      onChange={setQuantity}
    />
  );
}

describe("QuantitySelector", () => {
  it("increments and decrements without going below one", () => {
    render(<QuantityHarness />);

    fireEvent.click(
      screen.getByRole("button", { name: "Increase Desk Lamp quantity" }),
    );
    expect(screen.getByText("2")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Decrease Desk Lamp quantity" }),
    );
    expect(screen.getByText("1")).toBeTruthy();

    expect(
      screen.getByRole("button", { name: "Decrease Desk Lamp quantity" })
        .disabled,
    ).toBe(true);
  });
});
