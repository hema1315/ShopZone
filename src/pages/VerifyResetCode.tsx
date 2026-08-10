import { useState, useEffect, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import "./Login/auth.css";

interface VerifyResetCodeResponse {
  status: string;
}

interface ErrorResponse {
  message?: string;
  errors?: { msg: string };
}

interface LocationState {
  email: string;
}

export default function VerifyResetCode() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const [resetCode, setResetCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!state?.email) {
      navigate("/forgot-password", { replace: true });
    }
  }, [state, navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(
        "https://ecommerce.routemisr.com/api/v1/auth/verifyResetCode",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resetCode }),
        },
      );

      const data: VerifyResetCodeResponse & ErrorResponse = await res.json();

      if (!res.ok) {
        setError(data.message || data.errors?.msg || "Invalid code.");
        return;
      }

      navigate("/reset-password", { state: { email: state!.email } });
    } catch (err) {
      console.error("Verify reset code error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!state?.email) return null;

  return (
    <main className="container auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Verify Code</h1>
        <p className="auth-subtitle">Enter the code sent to {state.email}</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="resetCode">Reset Code</label>
            <input
              id="resetCode"
              type="text"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              required
              placeholder="6-digit code"
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Verifying..." : "Verify Code"}
          </button>
        </form>
      </div>
    </main>
  );
}
