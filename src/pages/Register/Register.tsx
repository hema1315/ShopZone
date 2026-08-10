import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";

import "../Login/auth.css";
import PasswordInput from "../../components/PasswordInput/PasswordInput";

interface SignupResponse {
  message: string;
  user: {
    name: string;
    email: string;
    role?: string;
  };
  token: string;
}

interface ErrorResponse {
  message?: string;
  errors?: { msg: string } | { msg: string }[];
}

function extractErrorMessage(data: ErrorResponse, fallback: string): string {
  if (data.message) return data.message;

  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors[0].msg;
  }

  if (data.errors && !Array.isArray(data.errors) && "msg" in data.errors) {
    return data.errors.msg;
  }

  return fallback;
}

const EGYPT_PHONE = /^01[0125][0-9]{8}$/;

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== rePassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!EGYPT_PHONE.test(phone)) {
      setError(
        "Please enter a valid Egyptian phone number (e.g. 01012345678).",
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(
        "https://ecommerce.routemisr.com/api/v1/auth/signup",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, rePassword, phone }),
        },
      );

      const data: SignupResponse & ErrorResponse = await res.json();

      if (!res.ok) {
        setError(extractErrorMessage(data, "Registration failed."));
        return;
      }

      login(data.token, data.user);
      navigate("/");
    } catch (err) {
      console.error("Register error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join ShopZone in seconds</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="John Doe"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="01xxxxxxxxx"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rePassword">Confirm Password</label>
            <PasswordInput
              id="rePassword"
              value={rePassword}
              onChange={(e) => setRePassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}
