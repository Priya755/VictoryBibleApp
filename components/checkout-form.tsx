"use client";

import Link from "next/link";
import { type ChangeEvent, type FocusEvent, type FormEvent, useState, useEffect } from "react";
import { formatPrice } from "@/lib/products";
import { useStore } from "@/components/store-provider";

const deliveryFields: {
  name: string;
  label: string;
  autoComplete: string;
  type?: string;
  inputMode?: "numeric";
  fullWidth?: boolean;
}[] = [
  { name: "name", label: "Full name", autoComplete: "name" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone number", type: "tel", inputMode: "numeric", autoComplete: "tel" },
  { name: "postalCode", label: "PIN code", inputMode: "numeric", autoComplete: "postal-code" },
  { name: "address", label: "Street address", autoComplete: "street-address", fullWidth: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State", autoComplete: "address-level1" },
];

function validateField(input: HTMLInputElement): string {
  const field = deliveryFields.find(({ name }) => name === input.name);
  if (!field) return "";

  const value = input.value.trim();
  if (!value) return `Please enter your ${field.label.toLowerCase()}.`;
  if (input.name === "name" && !/^[\p{L}\p{M}]+(?:\s+[\p{L}\p{M}]+)*$/u.test(value)) {
    return "Full name must contain only letters and spaces.";
  }
  if (input.name === "email" && input.validity.typeMismatch) return "Please enter a valid email address.";
  if (input.name === "phone" && !/^[0-9]+$/.test(value)) return "Phone number must contain only numbers.";
  if (input.name === "postalCode" && !/^[0-9]{6}$/.test(value)) return "PIN code must be 6 digits.";
  return "";
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function CheckoutForm() {
  const { items, subtotal, clearCart } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  function updateFieldError(input: HTMLInputElement) {
    const error = validateField(input);
    setErrors((current) => ({ ...current, [input.name]: error }));
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    if (event.target instanceof HTMLInputElement && event.target.required) updateFieldError(event.target);
  }

  function handleChange(event: ChangeEvent<HTMLFormElement>) {
    if (event.target instanceof HTMLInputElement && errors[event.target.name]) updateFieldError(event.target);
  }

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const inputs = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>(".form-grid input"));
    const nextErrors = Object.fromEntries(inputs.map((input) => [input.name, validateField(input)]));
    setErrors(nextErrors);
    const firstInvalid = inputs.find((input) => nextErrors[input.name]);
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = Object.fromEntries(new FormData(event.currentTarget));

      // Create order on backend
      const orderResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/v1$/, '')}/api/v1/payment/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Origin": window.location.origin },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          items: items.map((item) => ({
            name: item.product.name,
            quantity: item.quantity,
            unitPrice: item.product.price,
          })),
          total: subtotal,
        }),
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        throw new Error(errorData.message || "Failed to create order");
      }

      const orderData = await orderResponse.json();

      // Open Razorpay checkout
      if (!window.Razorpay) {
        throw new Error("Razorpay is not available. Please refresh and try again.");
      }

      const razorpayOptions = {
        key: orderData.keyId,
        amount: orderData.amount * 100,
        currency: orderData.currency,
        name: "Victory Bible Store",
        description: "Order Purchase",
        order_id: orderData.razorpayOrderId,
        handler: async (response: any) => {
          try {
            // Verify payment
            const verifyResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/v1$/, '')}/api/v1/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json", "Origin": window.location.origin },
              body: JSON.stringify({
                orderId: orderData.orderId,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });

            if (!verifyResponse.ok) {
              const errorData = await verifyResponse.json();
              throw new Error(errorData.message || "Payment verification failed");
            }

            setSubmitted(true);
            clearCart();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Payment verification failed");
            setLoading(false);
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: {
          color: "#3399cc",
        },
      };

      const razorpay = new window.Razorpay(razorpayOptions);
      razorpay.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process order");
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <section className="checkout-success">
        <span>✓</span><h1>Thank you for your order!</h1>
        <p>Your payment has been processed successfully. You will receive an order confirmation email shortly.</p>
        <Link className="primary-button" href="/">Continue shopping <span>→</span></Link>
      </section>
    );
  }

  if (!items.length) {
    return <section className="checkout-empty"><h1>Your basket is empty</h1><p>Add a book or gift before checkout.</p><Link className="primary-button" href="/bibles">Browse the store <span>→</span></Link></section>;
  }

  return (
    <section className="checkout-layout content-width">
      <form className="checkout-form" onSubmit={placeOrder} onBlur={handleBlur} onChange={handleChange} noValidate>
        <div className="checkout-heading"><span>01</span><div><h1>Delivery details</h1><p>Where should we send your order?</p></div></div>
        <div className="form-grid">
          {deliveryFields.map((field) => (
            <label key={field.name} className={field.fullWidth ? "full-field" : undefined}>
              {field.label}
              <input
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                inputMode={field.inputMode}
                required
                aria-invalid={errors[field.name] ? true : undefined}
                aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
              />
              {errors[field.name] && <span className="field-error" id={`${field.name}-error`}>{errors[field.name]}</span>}
            </label>
          ))}
        </div>
        <div className="checkout-heading payment-heading"><span>02</span><div><h2>Payment method</h2><p>Secure payment options</p></div></div>
        <label className="payment-choice"><input type="radio" name="payment" value="razorpay" defaultChecked /><span><strong>Pay online</strong><small>UPI, cards, net banking &amp; more with Razorpay</small></span><b>Razorpay</b></label>
        {error && <p className="checkout-error" style={{ color: "red", marginBottom: "1rem" }}>{error}</p>}
        <button className="checkout-button place-order" type="submit" disabled={loading}>
          {loading ? "Processing..." : `Place order · ${formatPrice(subtotal)}`} <span>→</span>
        </button>
      </form>
      <aside className="order-summary checkout-summary">
        <h2>Your order</h2>
        {items.map(({ product, quantity }) => <div className="checkout-line" key={product.id}><span>{product.name} <i>× {quantity}</i></span><strong>{formatPrice(product.price * quantity)}</strong></div>)}
        <div><span>Delivery</span><strong className="free-delivery">Free</strong></div>
        <div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
        <p className="secure-note">🔒 Your information is kept secure</p>
      </aside>
    </section>
  );
}
