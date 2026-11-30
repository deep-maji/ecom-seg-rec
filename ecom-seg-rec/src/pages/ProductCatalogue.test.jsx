import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider } from "../contexts/CartContext.jsx";
import ProductCatalogue from "./ProductCatalogue.jsx";

vi.mock("@clerk/react", () => ({
  useAuth: () => ({ isLoaded: true, isSignedIn: true, userId: "test-user" }),
}));

vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("../components/BootstrapAlert.jsx", () => ({
  default: () => null,
}));

vi.mock("bootstrap/dist/js/bootstrap.bundle.min.js", () => ({}));

const products = [
  {
    product_id: "headphones",
    display_name: "Noise Cancelling Headphones",
    category_en: "Electronics",
    image_url: "headphones.jpg",
    price: 99,
    avg_rating: 4.5,
    purchase_count: 12,
  },
  {
    product_id: "lamp",
    display_name: "Desk Lamp",
    category_en: "Home",
    image_url: "lamp.jpg",
    price: 35,
    avg_rating: 4,
    purchase_count: 8,
  },
];

const successfulResponse = (recommendations = products) => ({
  ok: true,
  json: async () => ({ recommendations }),
});

function renderCatalogue() {
  return render(
    <CartProvider>
      <ProductCatalogue
        selectedCategory="All"
        setSelectedCategory={vi.fn()}
      />
    </CartProvider>,
  );
}

describe("ProductCatalogue", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("shows a loading state while recommendations are pending", async () => {
    let resolveFetch;
    fetch.mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve;
      }),
    );

    renderCatalogue();
    expect(screen.getByText("Loading recommendations...")).toBeTruthy();

    await act(async () => {
      resolveFetch(successfulResponse());
    });

    expect(await screen.findByText("Desk Lamp")).toBeTruthy();
  });

  it("filters products by the search term", async () => {
    fetch.mockResolvedValue(successfulResponse());

    renderCatalogue();

    const search = await screen.findByRole("searchbox", {
      name: "Search products",
    });
    fireEvent.change(search, { target: { value: "headphones" } });

    expect(screen.getByText("Noise Cancelling Headphones")).toBeTruthy();
    expect(screen.queryByText("Desk Lamp")).toBeNull();
  });

  it("shows quantity controls only after adding a product to the cart", async () => {
    fetch.mockResolvedValue(successfulResponse());

    renderCatalogue();

    await screen.findByText("Noise Cancelling Headphones");
    expect(
      screen.queryByRole("button", {
        name: "Increase Noise Cancelling Headphones quantity",
      }),
    ).toBeNull();

    fireEvent.click(
      screen.getAllByRole("button", { name: "Add to Cart" })[0],
    );

    const increaseButton = await screen.findByRole("button", {
      name: "Increase Noise Cancelling Headphones quantity",
    });
    expect(screen.getByText("1")).toBeTruthy();

    fireEvent.click(increaseButton);
    expect(screen.getByText("2")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove Noise Cancelling Headphones from cart",
      }),
    );
    expect(
      screen.queryByRole("button", {
        name: "Increase Noise Cancelling Headphones quantity",
      }),
    ).toBeNull();
    expect(screen.getAllByRole("button", { name: "Add to Cart" })).toHaveLength(
      2,
    );
  });

  it("shows a retry action when loading fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetch
      .mockRejectedValueOnce(new Error("Network unavailable"))
      .mockResolvedValueOnce(successfulResponse());

    renderCatalogue();

    expect(
      await screen.findByText(
        "We couldn't load recommendations. Please check your connection and try again.",
      ),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Desk Lamp")).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
