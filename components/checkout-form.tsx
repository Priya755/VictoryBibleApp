"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { formatPrice } from "@/lib/products";
import { useStore } from "@/components/store-provider";

export function CheckoutForm() {
  const { items, subtotal, clearCart } = useStore();
  const [submitted, setSubmitted] = useState(false);

  function placeDemoOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    clearCart();
  }

  if (submitted) {
    return (
      <section className="checkout-success">
        <span>✓</span><h1>Thank you for your order!</h1>
        <p>This is a storefront preview. Razorpay payment processing and order confirmation will be connected when the backend is configured.</p>
        <Link className="primary-button" href="/">Continue shopping <span>→</span></Link>
      </section>
    );
  }

  if (!items.length) {
    return <section className="checkout-empty"><h1>Your basket is empty</h1><p>Add a book or gift before checkout.</p><Link className="primary-button" href="/bibles">Browse the store <span>→</span></Link></section>;
  }

  return (
    <section className="checkout-layout content-width">
      <form className="checkout-form" onSubmit={placeDemoOrder}>
        <div className="checkout-heading"><span>01</span><div><h1>Delivery details</h1><p>Where should we send your order?</p></div></div>
        <div className="form-grid">
          <label>Full name<input name="name" autoComplete="name" required /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
          <label>Phone number<input name="phone" type="tel" autoComplete="tel" required /></label>
          <label>PIN code<input name="postalCode" inputMode="numeric" autoComplete="postal-code" required /></label>
          <label className="full-field">Street address<input name="address" autoComplete="street-address" required /></label>
          <label>City<input name="city" autoComplete="address-level2" required /></label>
          <label>State<input name="state" autoComplete="address-level1" required /></label>
        </div>
        <div className="checkout-heading payment-heading"><span>02</span><div><h2>Payment method</h2><p>Secure payment options</p></div></div>
        <label className="payment-choice"><input type="radio" name="payment" value="razorpay" defaultChecked /><span><strong>Pay online</strong><small>UPI, cards, net banking &amp; more with Razorpay</small></span><b>Razorpay</b></label>
        <button className="checkout-button place-order" type="submit">Place demo order · {formatPrice(subtotal)} <span>→</span></button>
        <p className="demo-payment-note">Preview only: no payment will be collected. Razorpay will be enabled after secure server credentials are configured.</p>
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
