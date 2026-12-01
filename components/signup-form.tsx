"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

type RegistrationData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
};

class SignupApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function signupRequest<T>(path: string, body?: object): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("The API is not configured.");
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
    throw new SignupApiError(typeof message === "string" ? message : `Request failed (${response.status}).`, response.status);
  }
  return payload as T;
}

export function SignupForm() {
  const [formData, setFormData] = useState<RegistrationData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [challenge, setChallenge] = useState<{ challenge: string; expiresAt: string } | null>(null);
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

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
    try {
      await action();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      // Validate form
      if (!formData.firstName.trim()) throw new Error("Enter your first name.");
      if (!formData.lastName.trim()) throw new Error("Enter your last name.");
      if (!formData.email.trim()) throw new Error("Enter your email.");
      if (!formData.phone.trim()) throw new Error("Enter your phone number.");
      if (formData.password.length < 12) throw new Error("Password must be at least 12 characters.");
      if (formData.password !== confirmPassword) throw new Error("Passwords do not match.");

      const result = await signupRequest<{ challenge: string; expiresAt: string }>("/otp", {
        phone: formData.phone,
        purpose: "register",
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
      });
      setCode("");
      setChallenge(result);
    });
  }

  function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge) return;
    void run(async () => {
      await signupRequest("/otp/verify", {
        challenge: challenge.challenge,
        code,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
      });
      setSuccess(true);
      setChallenge(null);
      setCode("");
      // Redirect to account page after short delay
      setTimeout(() => {
        window.location.href = "/account";
      }, 2000);
    });
  }

  return (
    <main className="page-shell">
      <section className="customer-account">
        <p className="info-eyebrow">VICTORY BIBLE STORE</p>
        <h1>Create your account</h1>
        <p>Join us to track orders and access exclusive features.</p>

        {error && <p className="customer-error" role="alert">{error}</p>}
        {success && <p className="customer-success" style={{ color: "green", marginBottom: "1rem" }}>Account created successfully! Redirecting to your account...</p>}

        {challenge ? (
          <form className="customer-form" onSubmit={verifyCode}>
            <p>Enter the 6-digit code sent to <strong>{formData.phone}</strong>.</p>
            <label>
              Verification code
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value)}
                required
              />
            </label>
            <p className="customer-help">
              {seconds > 0
                ? `Code expires in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
                : "Code expired. Request a new code."}
            </p>
            <button className="primary-button" disabled={loading || seconds === 0} type="submit">
              Verify and create account
            </button>
            <button
              className="customer-secondary"
              disabled={loading}
              type="button"
              onClick={() => sendCode({ preventDefault: () => {} } as any)}
            >
              Send a new code
            </button>
            <button
              className="customer-text-button"
              type="button"
              onClick={() => {
                setChallenge(null);
                setCode("");
                setError("");
              }}
            >
              Change details
            </button>
          </form>
        ) : (
          <form className="customer-form" onSubmit={sendCode}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <label>
                First Name
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  maxLength={50}
                  required
                  placeholder="John"
                />
              </label>
              <label>
                Last Name
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  maxLength={50}
                  required
                  placeholder="Doe"
                />
              </label>
            </div>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                maxLength={255}
                required
                placeholder="john@example.com"
              />
            </label>

            <label>
              Phone number
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="10-digit number or country code"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                value={formData.password}
                onChange={handleInputChange}
                required
                placeholder="At least 12 characters"
              />
            </label>

            <label>
              Confirm Password
              <input
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm your password"
              />
            </label>

            <p className="customer-help">
              Password must be at least 12 characters. We'll verify your phone number by SMS.
            </p>

            <button className="primary-button" disabled={loading} type="submit">
              Send verification code
            </button>

            <p style={{ marginTop: "1.5rem", textAlign: "center" }}>
              Already have an account?{" "}
              <Link href="/account" className="customer-text-button" style={{ display: "inline" }}>
                Sign in here
              </Link>
            </p>
          </form>
        )}
      </section>
    </main>
  );
}
