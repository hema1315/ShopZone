import { useNavigate } from "react-router";
import { useState, type FormEvent } from "react";
import { useAuth } from "../contexts/AuthContext";
import PasswordInput from "../components/PasswordInput/PasswordInput";
import "./Login/auth.css";

interface ChangePasswordResponse {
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
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors[0].msg;
  }

  if (data.errors && !Array.isArray(data.errors) && "msg" in data.errors) {
    return data.errors.msg;
  }

  if (data.message && data.message.toLowerCase() !== "fail") {
    return data.message;
  }

  return fallback;
}

export default function ChangePassword() {
  const { token, login } = useAuth();

  const navigate = useNavigate();
  const [redirecting, setRedirecting] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== rePassword) {
      setError("Passwords do not match.");
      return;
    }

    if (newPassword === currentPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(
        "https://ecommerce.routemisr.com/api/v1/users/changeMyPassword",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            token: token ?? "",
          },
          body: JSON.stringify({
            currentPassword,
            password: newPassword,
            rePassword,
          }),
        },
      );

      const data: ChangePasswordResponse & ErrorResponse = await res.json();

      if (!res.ok) {
        setError(extractErrorMessage(data, "Change failed."));
        return;
      }

      login(data.token, data.user);
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setRePassword("");
      setRedirecting(true);

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      console.error("Change password error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Change Password</h1>
        <p className="auth-subtitle">Update your account password</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="currentPassword">Current Password</label>
            <PasswordInput
              id="currentPassword"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">New Password</label>
            <PasswordInput
              id="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rePassword">Confirm New Password</label>
            <PasswordInput
              id="rePassword"
              value={rePassword}
              onChange={(e) => setRePassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}
          {success && (
            <p className="auth-success">Password changed successfully.</p>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={submitting || redirecting}
          >
            {redirecting
              ? "Redirecting..."
              : submitting
                ? "Updating..."
                : "Change Password"}
          </button>
        </form>
      </div>
    </main>
  );
}
