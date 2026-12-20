import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import mainUrl from "../../api";

function ViewBill() {
  const { token } = useParams();
  const [billData, setBillData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);

  // M-Pesa STK Push states
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [payingIndex, setPayingIndex] = useState(null);
  const [stkStatus, setStkStatus] = useState({ state: "idle", message: "", receipt: "" });

  const fetchPublicBill = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(
        `${mainUrl}public-bill/${encodeURIComponent(token)}/`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to load your water bill.");
      }
      setBillData(data);
      // Pre-fill M-Pesa phone from bill data if available
      const defaultPhone = data.phone || data.items?.[0]?.phone || "";
      if (defaultPhone) setMpesaPhone(defaultPhone);
    } catch (err) {
      setError(err.message || "Failed to load water bill.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchPublicBill();
  }, [token, fetchPublicBill]);

  const copyAccountNumber = (text, idx) => {
    navigator.clipboard.writeText(String(text));
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 3000);
  };

  const pollPaymentStatus = (checkoutRequestId) => {
    let attempts = 0;
    const maxAttempts = 15; // Poll every 3s for 45 seconds

    const interval = setInterval(async () => {
      attempts += 1;
      try {
        const res = await fetch(
          `${mainUrl}mpesa/status/${encodeURIComponent(checkoutRequestId)}/`
        );
        const data = await res.json();

        if (data.status === "Completed") {
          clearInterval(interval);
          setPayingIndex(null);
          setStkStatus({
            state: "success",
            message: `Payment confirmed! M-Pesa Receipt: ${data.receipt || "Received"}`,
            receipt: data.receipt || "",
          });
          fetchPublicBill(); // Refresh balance to show PAID IN FULL
        } else if (data.status === "Failed") {
          clearInterval(interval);
          setPayingIndex(null);
          setStkStatus({
            state: "error",
            message: data.message || "Payment cancelled or failed. Please try again.",
            receipt: "",
          });
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          setPayingIndex(null);
          setStkStatus({
            state: "timeout",
            message: "Still waiting for confirmation. If you entered your PIN, refresh in a few seconds.",
            receipt: "",
          });
        }
      } catch {
        // Keep polling on temporary network hiccups
      }
    }, 3000);
  };

  const handleStkPush = async (idx, amountToPay) => {
    const cleanPhone = mpesaPhone.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 9) {
      setStkStatus({
        state: "error",
        message: "Please enter a valid M-Pesa phone number (e.g. 0712345678 or 254712345678).",
        receipt: "",
      });
      return;
    }

    const firstBillId = billData?.items?.[0]?.id;
    if (!firstBillId) {
      setStkStatus({ state: "error", message: "Bill ID missing.", receipt: "" });
      return;
    }

    try {
      setPayingIndex(idx);
      setStkStatus({
        state: "pending",
        message: "Sending M-Pesa prompt to your phone... Enter your PIN when prompted.",
        receipt: "",
      });

      const res = await fetch(`${mainUrl}mpesa/stk-push/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bill_id: firstBillId,
          phone: cleanPhone,
          amount: Math.max(1, Math.round(amountToPay)),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to initiate M-Pesa prompt.");
      }

      pollPaymentStatus(data.checkout_request_id);
    } catch (err) {
      setPayingIndex(null);
      setStkStatus({
        state: "error",
        message: err.message || "Could not send M-Pesa prompt.",
        receipt: "",
      });
    }
  };

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={cardStyle}>
          <p style={{ textAlign: "center", color: "#475569" }}>
            Loading your water bill statement...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={pageStyle}>
        <div style={cardStyle}>
          <h2 style={{ color: "#dc2626", marginTop: 0 }}>Bill Unavailable</h2>
          <p style={{ color: "#334155" }}>{error}</p>
          <p style={{ fontSize: "13px", color: "#64748b" }}>
            Please contact your water service provider for assistance.
          </p>
        </div>
      </div>
    );
  }

  const items = billData?.items || [];
  const payments = billData?.payments || [];
  const totalBalance = items.reduce((sum, item) => sum + Number(item.bal || 0), 0);
  const isPaid = totalBalance <= 0;
  const fmt = (d) => (d ? String(d).split("-").reverse().join("/") : "");
  const isMpesaMethod = (m) =>
    /mpesa|m-pesa|till|paybill|send money/i.test(String(m || ""));

  return (
    <div style={pageStyle}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #ffffff !important; }
        }
      `}</style>

      <div style={cardStyle}>
        {/* Top Action Bar */}
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
            paddingBottom: "12px",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <span
            style={{
              padding: "4px 10px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: "600",
              backgroundColor: isPaid ? "#dcfce7" : "#fef3c7",
              color: isPaid ? "#166534" : "#92400e",
            }}
          >
            {isPaid ? "PAID IN FULL" : "PAYMENT DUE"}
          </span>

          <button
            onClick={() => window.print()}
            style={{
              backgroundColor: "#0284c7",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              padding: "8px 14px",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            Save / Print PDF
          </button>
        </div>

        {/* Water Provider & Customer Header */}
        <div style={{ marginBottom: "20px" }}>
          <h1 style={{ margin: "0 0 4px 0", fontSize: "22px", color: "#0f172a" }}>
            {billData.agency_name || "Water Billing Statement"}
          </h1>
          <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
            Water Bill
          </p>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            backgroundColor: "#f8fafc",
            padding: "14px",
            borderRadius: "8px",
            marginBottom: "20px",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", color: "#64748b" }}>BILLED TO</div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: "#0f172a" }}>
              {billData.customer_name}
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "12px", color: "#64748b" }}>Billing Date:</div>
            <div style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>
              {billData.billing_date ? fmt(billData.billing_date) : "Current Billing Cycle"}
            </div>
            {billData.due_date && (
              <div style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>
                Pay By: <strong>{fmt(billData.due_date)}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Meter Readings & Charges Breakdown */}
        <h3 style={{ fontSize: "15px", color: "#0f172a", marginBottom: "10px" }}>
          Readings & Charges
        </h3>

        <div style={{ overflowX: "auto", marginBottom: "20px" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "13px",
              textAlign: "left",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#f1f5f9", color: "#334155" }}>
                <th style={thStyle}>Account</th>
                <th style={thStyle}>Prev</th>
                <th style={thStyle}>Curr</th>
                <th style={thStyle}>Usage</th>
                <th style={thStyle}>Current Bill</th>
                <th style={thStyle}>Bal b/d</th>
                <th style={thStyle}>Penalty/Disc</th>
                <th style={thStyle}>Balance Due</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const penalty = Number(item.penalty || 0);
                return (
                  <tr key={item.id || idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <td style={tdStyle}>
                      <strong>{item.sms_name}</strong>
                    </td>
                    <td style={tdStyle}>{item.prev_user}</td>
                    <td style={tdStyle}>{item.cur_user}</td>
                    <td style={tdStyle}>{item.units_used}</td>
                    <td style={tdStyle}>KES {Number(item.bill || 0).toLocaleString()}</td>
                    <td style={tdStyle}>KES {Number(item.b_cd || 0).toLocaleString()}</td>
                    <td style={tdStyle}>
                      {penalty === 0
                        ? "-"
                        : penalty > 0
                        ? `+KES ${penalty.toLocaleString()}`
                        : `-KES ${Math.abs(penalty).toLocaleString()}`}
                    </td>
                    <td style={tdStyle}>
                      <strong>KES {Number(item.bal || 0).toLocaleString()}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Total Payable Banner */}
        <div
          style={{
            backgroundColor: "#0f172a",
            color: "#ffffff",
            padding: "16px",
            borderRadius: "8px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
          }}
        >
          <span style={{ fontSize: "15px", fontWeight: "500" }}>TOTAL AMOUNT TO PAY</span>
          <span style={{ fontSize: "22px", fontWeight: "800" }}>
            KES {Math.max(0, totalBalance).toLocaleString()}
          </span>
        </div>

        {/* M-Pesa Phone Input & Live Status Banner */}
        {!isPaid && (
          <div
            className="no-print"
            style={{
              backgroundColor: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "8px",
              padding: "14px",
              marginBottom: "18px",
            }}
          >
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: "700",
                color: "#166534",
                marginBottom: "6px",
              }}
            >
              M-PESA PHONE NUMBER FOR INSTANT PROMPT
            </label>
            <input
              type="tel"
              placeholder="e.g. 0712345678 or 254712345678"
              value={mpesaPhone}
              onChange={(e) => setMpesaPhone(e.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "9px 12px",
                borderRadius: "6px",
                border: "1px solid #86efac",
                fontSize: "14px",
              }}
            />
          </div>
        )}

        {stkStatus.state !== "idle" && (
          <div
            className="no-print"
            style={{
              padding: "12px 14px",
              borderRadius: "8px",
              marginBottom: "16px",
              fontSize: "13px",
              fontWeight: "600",
              backgroundColor:
                stkStatus.state === "success"
                  ? "#dcfce7"
                  : stkStatus.state === "error"
                  ? "#fee2e2"
                  : "#fef3c7",
              color:
                stkStatus.state === "success"
                  ? "#166534"
                  : stkStatus.state === "error"
                  ? "#991b1b"
                  : "#92400e",
            }}
          >
            {stkStatus.message}
          </div>
        )}

        {/* Payment Instructions with STK Push & Copy Fallback */}
        <h3 style={{ fontSize: "15px", color: "#0f172a", marginBottom: "10px" }}>
          How to Pay
        </h3>

        {payments.length === 0 ? (
          <p style={{ fontSize: "13px", color: "#64748b" }}>
            Contact your water provider for payment details.
          </p>
        ) : (
          <div style={{ display: "grid", gap: "10px", marginBottom: "20px" }}>
            {payments.map((p, idx) => {
              const canStkPush = isMpesaMethod(p.method_type) && !isPaid;
              const isRowPaying = payingIndex === idx;

              return (
                <div
                  key={idx}
                  style={{
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    padding: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: "700", color: "#0284c7" }}>
                      {p.method_type} {p.provider ? `(${p.provider})` : ""}
                    </div>
                    {p.acc_name && (
                      <div style={{ fontSize: "13px", color: "#334155" }}>
                        Name: <strong>{p.acc_name}</strong>
                      </div>
                    )}
                    <div style={{ fontSize: "14px", color: "#0f172a" }}>
                      Account / Till No: <strong>{p.acc_num}</strong>
                    </div>
                  </div>

                  {p.acc_num && (
                    <button
                      className="no-print"
                      disabled={payingIndex !== null}
                      onClick={() =>
                        canStkPush
                          ? handleStkPush(idx, totalBalance)
                          : copyAccountNumber(p.acc_num, idx)
                      }
                      style={{
                        backgroundColor: canStkPush
                          ? isRowPaying
                            ? "#15803d"
                            : "#16a34a"
                          : copiedIndex === idx
                          ? "#0284c7"
                          : "#e2e8f0",
                        color: canStkPush || copiedIndex === idx ? "#ffffff" : "#0f172a",
                        border: "none",
                        borderRadius: "6px",
                        padding: "8px 14px",
                        fontSize: "12px",
                        fontWeight: "600",
                        cursor: payingIndex !== null ? "not-allowed" : "pointer",
                      }}
                    >
                      {canStkPush
                        ? isRowPaying
                          ? "Processing..."
                          : "Click to pay"
                        : copiedIndex === idx
                        ? "Copied!"
                        : "Copy Account"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div
          style={{
            borderTop: "1px solid #e2e8f0",
            paddingTop: "12px",
            textAlign: "center",
            fontSize: "12px",
            color: "#64748b",
          }}
        >
          For billing inquiries, contact us on <strong>0741088799</strong>
        </div>
      </div>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  backgroundColor: "#f1f5f9",
  padding: "20px 12px",
  fontFamily: "system-ui, -apple-system, sans-serif",
};

const cardStyle = {
  maxWidth: "680px",
  margin: "0 auto",
  backgroundColor: "#ffffff",
  borderRadius: "12px",
  padding: "24px",
  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
};

const thStyle = {
  padding: "10px 8px",
  fontWeight: "600",
  borderBottom: "2px solid #cbd5e1",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "10px 8px",
  color: "#1e293b",
  whiteSpace: "nowrap",
};

export default ViewBill;