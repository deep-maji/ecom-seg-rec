import { Link } from "react-router-dom";
import { useAuth, useUser } from "@clerk/react";
import { useCallback, useState } from "react";
import { useCart } from "../contexts/cartContext.js";
import BootstrapAlert from "../components/BootstrapAlert.jsx";
import QuantitySelector from "../components/QuantitySelector.jsx";
import { formatBrl, formatInr } from "./priceUtils.js";

export default function Cart() {
  const { isSignedIn, userId } = useAuth();
  const { user } = useUser();
  const { cart, updateQuantity, removeFromCart, clearCart, totalItems } =
    useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [notice, setNotice] = useState(null);
  const closeNotice = useCallback(() => setNotice(null), []);
  // কার্টের মোট দাম হিসাব করা
  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  // প্রোডাক্ট রিমুভ ফাংশন
  const handleRemoveFromCart = (id) => {
    removeFromCart(id);
  };

  // সিমুলেটেড চেকআউট ফাংশন
  const handleCheckout = async () => {
    const email = user?.primaryEmailAddress?.emailAddress;

    if (!isSignedIn || !userId || !email) {
      setNotice({
        type: "warning",
        message: "Please sign in with an email address before checking out.",
      });
      return;
    }

    setIsCheckingOut(true);
    try {
      const apiBase = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
      const response = await fetch(`${apiBase}/api/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          clerk_user_id: userId,
          email,
          full_name: user.fullName || null,
          items: cart.map((item) => ({
            product_id: String(item.product_id),
            quantity: item.quantity,
            unit_price: Number(item.price),
          })),
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(
          `Checkout request failed (${response.status}): ${errorBody}`,
        );
      }

      const checkout = await response.json();
      clearCart();
      setNotice({
        type: "success",
        message: `Checkout successful! Order ID: ${checkout.order_id} | Total: ${formatBrl(checkout.total_amount)} (${formatInr(checkout.total_amount)})`,
      });
    } catch (error) {
      console.error("Unable to complete checkout:", error);
      setNotice({
        type: "danger",
        message: "Checkout failed. Please try again.",
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div
      style={{ backgroundColor: "#f1f3f6", minHeight: "100vh" }}
      className="py-4"
    >
      <BootstrapAlert alert={notice} onClose={closeNotice} />
      <div className="container">
        <h3 className="fw-bold mb-4">Shopping Cart</h3>

        <div className="row">
          {/* কার্ট আইটেম লিস্ট */}
          <div className="col-md-8">
            {cart.length === 0 ? (
              <div className="card border-0 shadow-sm rounded-1 p-5 text-center">
                <h4 className="text-muted mb-3">Your cart is empty!</h4>
                <p>
                  Explore our wide range of products and add them to your cart.
                </p>
                <Link
                  to="/"
                  className="btn btn-primary fw-bold mt-2 mx-auto"
                  style={{ width: "200px" }}
                >
                  Shop Now
                </Link>
              </div>
            ) : (
              <div className="card border-0 shadow-sm rounded-1 mb-3">
                <div className="card-body p-0">
                  {cart.map((item, index) => (
                    <div
                      key={item.product_id || index}
                      className="d-flex flex-column flex-sm-row align-items-sm-center gap-3 p-3 border-bottom"
                    >
                      <img
                        src={item.image_url}
                        alt={item.display_name}
                        style={{
                          width: "80px",
                          height: "80px",
                          objectFit: "contain",
                        }}
                        className="me-4"
                      />
                      <div className="flex-grow-1">
                        <h6 className="fw-bold text-dark mb-1">
                          {item.display_name}
                        </h6>
                        <p className="text-muted small mb-2">
                          Category: {item.category_en}
                        </p>
                        <h5 className="fw-bold mb-0">
                          {formatBrl(item.price)}{" "}
                          <span className="text-muted fs-6">
                            ({formatInr(item.price)})
                          </span>{" "}
                        </h5>
                      </div>
                      <div className="d-flex align-items-center gap-3">
                        <QuantitySelector
                          label={item.display_name}
                          value={item.quantity}
                          onChange={(quantity) =>
                            updateQuantity(item.product_id, quantity)
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-outline-danger fw-bold rounded-1"
                          onClick={() =>
                            handleRemoveFromCart(item.product_id)
                          }
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* অর্ডার সামারি (ডানদিকে) */}
          <div className="col-md-4">
            <div
              className="card border-0 shadow-sm rounded-1 p-4 sticky-top"
              style={{ top: "80px" }}
            >
              <h5 className="fw-bold text-secondary mb-4 pb-2 border-bottom">
                PRICE DETAILS
              </h5>

              <div className="d-flex justify-content-between mb-3">
                <span>Price ({totalItems} items)</span>
                <span>
                  {formatBrl(totalPrice)} ({formatInr(totalPrice)})
                </span>
              </div>
              <div className="d-flex justify-content-between mb-3 text-success">
                <span>Delivery Charges</span>
                <span>FREE</span>
              </div>

              <div className="d-flex justify-content-between mb-4 pb-3 border-bottom fw-bold fs-5">
                <span>Total Amount</span>
                <span>
                  {formatBrl(totalPrice)} ({formatInr(totalPrice)})
                </span>
              </div>

              {/* সিমুলেটেড চেকআউট বাটন */}
              <button
                className="btn btn-warning w-100 fw-bold py-2 mb-2"
                style={{
                  backgroundColor: "#fb641b",
                  color: "white",
                  border: "none",
                  borderRadius: "2px",
                }}
                onClick={handleCheckout}
                disabled={cart.length === 0 || isCheckingOut}
              >
                {isCheckingOut ? "PROCESSING..." : "PLACE ORDER (SIMULATED)"}
              </button>
              <small
                className="text-muted text-center d-block"
                style={{ fontSize: "11px" }}
              >
                *This is a simulation. No real payments are processed.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
