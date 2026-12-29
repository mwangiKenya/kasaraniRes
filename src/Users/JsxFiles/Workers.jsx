import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../CssFiles/Workers.module.css";
import mainUrl from "../../api";

const LOGIN_URL = `${mainUrl}users_login/`;
const VERIFY_OTP_URL = `${mainUrl}verify-worker-otp/`; // Update this endpoint to match your backend

const ROUTES = {
  admin: "/Dashboard",
  reader: "/FieldReadings",
  billing: "/BillingDashboard",
};

function Workers() {
  const navigate = useNavigate();
  const [step, setStep] = useState("login"); // "login" | "verif"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [notice, setNotice] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);

  // Step 1: Verify credentials & trigger OTP
  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setNotice({ type: "", message: "" });
    setLoading(true);

    try {
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setPassword("");
        setStep("verif");
        setNotice({
          type: "success",
          message: data.message || "We have sent an OTP to your phone.",
        });
      } else {
        setNotice({
          type: "error",
          message: data.error || data.message || "Login failed. Check details.",
        });
      }
    } catch {
      setNotice({ type: "error", message: "Unable to reach the server." });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP & store session details
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!otp.trim()) {
      setNotice({ type: "error", message: "Please enter the OTP." });
      return;
    }

    setNotice({ type: "", message: "" });
    setLoading(true);

    try {
      const response = await fetch(VERIFY_OTP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), otp: otp.trim() }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        localStorage.clear();
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("username", data.username);
        localStorage.setItem("agency", data.agency);
        navigate(ROUTES[data.role] || "/");
      } else {
        setNotice({
          type: "error",
          message: data.error || data.message || "Invalid or expired OTP.",
        });
      }
    } catch {
      setNotice({ type: "error", message: "Unable to reach the server." });
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setStep("login");
    setOtp("");
    setNotice({ type: "", message: "" });
  };

  return (
    <div className={styles.page}>
      <main className={styles.formSide} style={{ marginTop: "60px" }}>
        <div className={styles.card}>
          <h1 className={styles.title}>
            {step === "login" ? "Login to Continue" : "Verify OTP"}
          </h1>

          {notice.message && (
            <div
              className={`${styles.notice} ${
                notice.type === "error" ? styles.error : ""
              }`}
              role="alert"
            >
              <span>{notice.message}</span>
            </div>
          )}

          {step === "login" ? (
            <form onSubmit={handleLogin} className={styles.form} aria-busy={loading}>
              <div className={styles.field}>
                <label className={styles.label}>Email Address</label>
                <div className={styles.inputWrap}>
                  <input
                    type="text"
                    placeholder="Personal Email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className={styles.input}
                    style={{ paddingLeft: "16px" }}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Password</label>
                <div className={styles.inputWrap}>
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={styles.input}
                    style={{ paddingLeft: "16px" }}
                    disabled={loading}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className={styles.button}>
                {loading ? <div className={styles.spinner}></div> : "Let me in →"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className={styles.form} aria-busy={loading}>
              <div className={styles.field}>
                <label className={styles.label}>One-Time Password</label>
                <div className={styles.inputWrap}>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter the OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    className={styles.input}
                    style={{ paddingLeft: "16px" }}
                    disabled={loading}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className={styles.button}>
                {loading ? <div className={styles.spinner}></div> : "Verify →"}
              </button>

              <button
                type="button"
                onClick={handleBackToLogin}
                disabled={loading}
                style={{
                  background: "transparent",
                  border: "none",
                  marginTop: "10px",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Back to Login
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default Workers;