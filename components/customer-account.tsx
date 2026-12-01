"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/products";

type Order = {
  reference: string;
  placedAt: string;
  status: string;
  total: number;
  items: { name: string; quantity: number; unitPrice: number }[];
};

class CustomerApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function customerRequest<T>(path: string, body?: object): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("The customer API is not configured.");
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/customer${path}`, {
    method: body ? "POST" : "GET",
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    const message = typeof payload === "object" && payload !== null && "message" in payload ? payload.message : undefined;
    throw new CustomerApiError(typeof message === "string" ? message : `Request failed (${response.status}).`, response.status);
  }
  return payload as T;
}

export function CustomerAccount() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [challenge, setChallenge] = useState<{ challenge: string; expiresAt: string } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [customer, setCustomer] = useState<{ phone: string; firstName: string | null; lastName: string | null; email: string | null } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAccount = useCallback(async () => {
    const current = await customerRequest<{ phone: string }>("/me");
    const history = await customerRequest<Order[]>("/orders");
    setCustomer(current);
    setOrders(history);
  }, []);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const current = await customerRequest<{ phone: string }>("/me");
        const history = await customerRequest<Order[]>("/orders");
        if (active) { setCustomer(current); setOrders(history); }
      } catch (requestError) {
        if (active && !(requestError instanceof CustomerApiError && requestError.status === 401)) {
          setError(requestError instanceof Error ? requestError.message : "Could not load your account.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void checkSession();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!challenge) return;
    function updateTimer() {
      setSeconds(Math.max(0, Math.ceil((Date.parse(challenge!.expiresAt) - Date.now()) / 1000)));
    }
    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(timer);
  }, [challenge]);

  async function run(action: () => Promise<void>) {
    setError("");
    setLoading(true);
    try { await action(); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Something went wrong."); }
    finally { setLoading(false); }
  }

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      await customerRequest("/login", { phone, password });
      setPassword("");
      await loadAccount();
    });
  }

  function sendCode(purpose: "login" | "register") {
    void run(async () => {
      if (!phone.trim()) throw new Error("Enter your phone number first.");
      if (purpose === "register" && password.length < 12) throw new Error("Password must be at least 12 characters.");
      const result = await customerRequest<{ challenge: string; expiresAt: string }>("/otp", { phone, purpose });
      setMode(purpose);
      setCode("");
      setChallenge(result);
    });
  }

  function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge) return;
    void run(async () => {
      await customerRequest("/otp/verify", { challenge: challenge.challenge, code, password: mode === "register" ? password : "" });
      setChallenge(null);
      setPassword("");
      setCode("");
      await loadAccount();
    });
  }

  function signOut() {
    void run(async () => {
      await customerRequest("/logout", {});
      setCustomer(null);
      setOrders([]);
      setPhone("");
    });
  }

  return (
    <main className="page-shell">
      <section className="customer-account">
        <p className="info-eyebrow">VICTORY BIBLE STORE</p>
        {customer ? (
          <>
            <div className="customer-account-heading">
              <div>
                <h1>Your account</h1>
                <p>{customer.firstName && customer.lastName ? `${customer.firstName} ${customer.lastName}` : customer.phone}</p>
                {customer.email && <p>{customer.email}</p>}
              </div>
              <button type="button" className="customer-secondary" onClick={signOut} disabled={loading}>Sign out</button>
            </div>
            {error && <p className="customer-error" role="alert">{error}</p>}
            <h2>Order history</h2>
            {orders.length ? orders.map((order) => (
              <article className="customer-order" key={order.reference}>
                <h3>Order {order.reference}</h3>
                <p>{new Date(order.placedAt).toLocaleDateString("en-IN")} · {order.status}</p>
                <ul>{order.items.map((item, index) => <li key={`${item.name}-${index}`}>{item.name} × {item.quantity} · {formatPrice(item.unitPrice * item.quantity)}</li>)}</ul>
                <strong>Total: {formatPrice(order.total)}</strong>
              </article>
            )) : <p>No orders found for this phone number.</p>}
            <p className="customer-help">Only orders recorded for your verified phone number appear here. Checkout is currently a preview.</p>
            <Link href="/shop" className="primary-button">Continue shopping <span>→</span></Link>
          </>
        ) : (
          <>
            <h1>{mode === "register" ? "Create your account" : "Sign in"}</h1>
            <p>Use your phone number to access your order history.</p>
            {error && <p className="customer-error" role="alert">{error}</p>}
            {challenge ? (
              <form className="customer-form" onSubmit={verifyCode}>
                <p>Enter the 6-digit code sent to {phone}.</p>
                <label>Verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} required /></label>
                <p className="customer-help">{seconds > 0 ? `Code expires in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : "Code expired. Request a new code."}</p>
                <button className="primary-button" disabled={loading || seconds === 0} type="submit">Verify and continue</button>
                <button className="customer-secondary" disabled={loading} type="button" onClick={() => sendCode(mode)}>Send a new code</button>
                <button className="customer-text-button" type="button" onClick={() => { setChallenge(null); setCode(""); setError(""); }}>Change details</button>
              </form>
            ) : (
              <form className="customer-form" onSubmit={mode === "login" ? signIn : (event) => { event.preventDefault(); sendCode("register"); }}>
                <label>Phone number<input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="10-digit number or country code" required /></label>
                <label>Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "register" ? 12 : undefined} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
                {mode === "register" && <p className="customer-help">Use at least 12 characters, up to 72 bytes. We’ll verify your phone number by SMS.</p>}
                <button className="primary-button" disabled={loading} type="submit">{mode === "register" ? "Send verification code" : "Sign in"}</button>
                {mode === "login" && <button className="customer-secondary" disabled={loading} type="button" onClick={() => sendCode("login")}>Sign in with SMS code</button>}
                <button className="customer-text-button" type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setPassword(""); setError(""); }}>
                  {mode === "login" ? "New here? Create an account" : "Already have an account? Sign in"}
                </button>
              </form>
            )}
          </>
        )}
      </section>
    </main>
  );
}
