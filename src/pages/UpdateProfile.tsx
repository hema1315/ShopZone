import { useState, useEffect, type FormEvent } from "react";
import { useAuth } from "../contexts/AuthContext";
import "./Login/auth.css";

interface UpdateProfileResponse {
  message: string;
  user: {
    name: string;
    email: string;
    role?: string;
  };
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

export default function UpdateProfile() {
  const { user, token, updateUser } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");

  const [initialValues, setInitialValues] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(false), 3000);
    return () => clearTimeout(timer);
  }, [success]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    const body: Record<string, string> = {};
    if (name.trim() && name.trim() !== initialValues.name)
      body.name = name.trim();
    if (email.trim() && email.trim() !== initialValues.email)
      body.email = email.trim();

    if (Object.keys(body).length === 0) {
      setError("No changes to save.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(
        "https://ecommerce.routemisr.com/api/v1/users/updateMe",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            token: token ?? "",
          },
          body: JSON.stringify(body),
        },
      );

      const data: UpdateProfileResponse & ErrorResponse = await res.json();

      if (!res.ok) {
        setError(extractErrorMessage(data, "Update failed."));
        return;
      }

      updateUser(data.user);

      setName(data.user.name);
      setEmail(data.user.email);

      setInitialValues({
        name: data.user.name,
        email: data.user.email,
      });

      setSuccess(true);
    } catch (err) {
      console.error("Update profile error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Edit Profile</h1>
        <p className="auth-subtitle">Update your account details</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              placeholder="you@example.com"
            />
          </div>

          {error && <p className="auth-error">{error}</p>}
          {success && (
            <p className="auth-success">Profile updated successfully.</p>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}
