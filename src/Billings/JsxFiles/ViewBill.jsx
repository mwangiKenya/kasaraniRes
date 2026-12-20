import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import mainUrl from "../../api";

function ViewBill() {
  const { token } = useParams();
  const [billData, setBillData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Payment Modal & M-Pesa STK Push states
  const [showPayModal, setShowPayModal] = useState(false);
  const [payOption, setPayOption] = useState("full"); // "full" | "partial"
  const [partialAmount, setPartialAmount] = useState("");
  const [useAltPhone, setUseAltPhone] = useState(false);
  const [altPhone, setAltPhone] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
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

  const openPaymentModal = () => {
    setPayOption("full");
    setPartialAmount("");
    setUseAltPhone(false);
    setAltPhone("");
    setStkStatus({ state: "idle", message: "", receipt: "" });
    setShowPayModal(true);
  };

  const closePaymentModal = () => {
    if (isProcessing) return;
    setShowPayModal(false);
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
          setIsProcessing(false);
          setStkStatus({
            state: "success",
            message: `Payment confirmed! M-Pesa Receipt: ${data.receipt || "Received"}`,
            receipt: data.receipt || "",
          });
          fetchPublicBill(); // Refresh balance from database
        } else if (data.status === "Failed") {
          clearInterval(interval);
          setIsProcessing(false);
          setStkStatus({
            state: "error",
            message: data.message || "Payment cancelled or failed. Please try again.",
            receipt: "",
          });
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          setIsProcessing(false);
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

  const handleStkPush = async (e) => {
    e.preventDefault();

    const items = billData?.items || [];
    const totalBalance = items.reduce((sum, item) => sum + Number(item.bal || 0), 0);
    const dbPhone = billData?.phone || items[0]?.phone || "";

    // Determine final phone number (default to DB phone unless custom phone entered)
    const chosenPhone = useAltPhone && altPhone.trim() ? altPhone : dbPhone;
    const cleanPhone = String(chosenPhone).replace(/\D/g, "");

    if (!cleanPhone || cleanPhone.length < 9) {
      setStkStatus({
        state: "error",
        message: "Please provide a valid M-Pesa phone number (e.g. 0712345678 or 254712345678).",
        receipt: "",
      });
      return;
    }

    // Determine final amount (default to full database balance unless partial selected)
    const rawAmount = payOption === "partial" ? Number(partialAmount) : totalBalance;
    if (!rawAmount || Number.isNaN(rawAmount) || rawAmount < 1) {
      setStkStatus({
        state: "error",
        message: "Please enter a valid amount of at least KES 1.",
        receipt: "",
      });
      return;
    }

    const firstBillId = items[0]?.id;
    if (!firstBillId) {
      setStkStatus({ state: "error", message: "Bill ID missing.", receipt: "" });
      return;
    }

    try {
      setIsProcessing(true);
      setStkStatus({
        state: "pending",
        message: `Sending M-Pesa prompt for KES ${Math.round(rawAmount).toLocaleString()} to ${chosenPhone}... Check your phone and enter your PIN.`,
        receipt: "",
      });

      const res = await fetch(`${mainUrl}mpesa/stk-push/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bill_id: firstBillId,
          phone: cleanPhone,
          amount: Math.round(rawAmount),
        }),
      });

      const rawText = await res.text();
      let data;
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`Server returned HTTP ${res.status}. Please try again.`);
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to initiate M-Pesa prompt.");
      }

      pollPaymentStatus(data.checkout_request_id);
    } catch (err) {
      setIsProcessing(false);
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
  const totalBalance = Math.max(
    0,
    items.reduce((sum, item) => sum + Number(item.bal || 0), 0)
  );
  const dbPhone = billData?.phone || items[0]?.phone || "";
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
            {dbPhone && (
              <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
                Phone: {dbPhone}
              </div>
            )}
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

        {/* Total Payable Banner with Primary "Proceed to pay" CTA */}
        <div
          style={{
            backgroundColor: "#0f172a",
            color: "#ffffff",
            padding: "18px",
            borderRadius: "10px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "24px",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "600" }}>
              TOTAL AMOUNT TO PAY
            </div>
            <div style={{ fontSize: "24px", fontWeight: "800", marginTop: "2px" }}>
              KES {totalBalance.toLocaleString()}
            </div>
          </div>

          {!isPaid && (
            <button
              className="no-print"
              onClick={openPaymentModal}
              style={{
                backgroundColor: "#16a34a",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "12px 20px",
                fontSize: "14px",
                fontWeight: "700",
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(22, 163, 74, 0.35)",
              }}
            >
              Proceed to pay
            </button>
          )}
        </div>

        {/* Payment Instructions */}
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
                      onClick={() =>
                        canStkPush
                          ? openPaymentModal()
                          : copyAccountNumber(p.acc_num, idx)
                      }
                      style={{
                        backgroundColor: canStkPush
                          ? "#16a34a"
                          : copiedIndex === idx
                          ? "#0284c7"
                          : "#e2e8f0",
                        color: canStkPush || copiedIndex === idx ? "#ffffff" : "#0f172a",
                        border: "none",
                        borderRadius: "6px",
                        padding: "8px 14px",
                        fontSize: "12px",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      {canStkPush
                        ? "Proceed to pay"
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

      {/* M-Pesa Payment Modal */}
      {showPayModal && (
        <div className="no-print" style={modalOverlayStyle} onClick={closePaymentModal}>
          <div style={modalBoxStyle} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #e2e8f0",
                paddingBottom: "12px",
                marginBottom: "16px",
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: "18px", color: "#0f172a" }}>
                  Pay Water Bill via M-Pesa
                </h2>
                <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#64748b" }}>
                  Instant M-Pesa Express STK Prompt
                </p>
              </div>
              <button
                onClick={closePaymentModal}
                disabled={isProcessing}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "20px",
                  color: "#64748b",
                  cursor: isProcessing ? "not-allowed" : "pointer",
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleStkPush}>
              {/* Section 1: Amount Option Selection */}
              <div style={{ marginBottom: "16px" }}>
                <label style={sectionLabelStyle}>1. SELECT AMOUNT TO PAY</label>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setPayOption("full")}
                    style={{
                      ...optionCardStyle,
                      borderColor: payOption === "full" ? "#16a34a" : "#cbd5e1",
                      backgroundColor: payOption === "full" ? "#f0fdf4" : "#ffffff",
                    }}
                  >
                    <div style={{ fontSize: "12px", fontWeight: "700", color: "#0f172a" }}>
                      Pay Full Amount
                    </div>
                    <div style={{ fontSize: "15px", fontWeight: "800", color: "#16a34a", marginTop: "4px" }}>
                      KES {totalBalance.toLocaleString()}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setPayOption("partial")}
                    style={{
                      ...optionCardStyle,
                      borderColor: payOption === "partial" ? "#16a34a" : "#cbd5e1",
                      backgroundColor: payOption === "partial" ? "#f0fdf4" : "#ffffff",
                    }}
                  >
                    <div style={{ fontSize: "12px", fontWeight: "700", color: "#0f172a" }}>
                      Pay Partial Amount
                    </div>
                    <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
                      Enter custom amount
                    </div>
                  </button>
                </div>

                {payOption === "partial" && (
                  <div style={{ marginTop: "12px" }}>
                    <label style={fieldLabelStyle}>Enter Amount (KES)</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      placeholder={`Enter amount (Full bill: KES ${totalBalance.toLocaleString()})`}
                      value={partialAmount}
                      disabled={isProcessing}
                      onChange={(e) => setPartialAmount(e.target.value)}
                      style={inputStyle}
                      autoFocus
                    />
                  </div>
                )}
              </div>

              {/* Section 2: Phone Number Selection */}
              <div style={{ marginBottom: "18px" }}>
                <label style={sectionLabelStyle}>2. M-PESA PHONE NUMBER</label>

                <div style={{ marginBottom: "10px" }}>
                  <label style={fieldLabelStyle}>Registered Account Number (Default)</label>
                  <input
                    type="text"
                    value={dbPhone || "No phone number on file"}
                    readOnly
                    disabled
                    style={{
                      ...inputStyle,
                      backgroundColor: "#f1f5f9",
                      color: "#475569",
                      cursor: "not-allowed",
                    }}
                  />
                </div>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "#0f172a",
                    cursor: "pointer",
                    marginBottom: useAltPhone ? "8px" : "0",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={useAltPhone}
                    disabled={isProcessing}
                    onChange={(e) => {
                      setUseAltPhone(e.target.checked);
                      if (!e.target.checked) setAltPhone("");
                    }}
                  />
                  Use a different M-Pesa number
                </label>

                {useAltPhone && (
                  <input
                    type="tel"
                    placeholder="Enter M-Pesa number (e.g. 0712345678)"
                    value={altPhone}
                    disabled={isProcessing}
                    onChange={(e) => setAltPhone(e.target.value)}
                    style={inputStyle}
                  />
                )}
              </div>

              {/* Live STK Status Feedback */}
              {stkStatus.state !== "idle" && (
                <div
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    marginBottom: "16px",
                    fontSize: "13px",
                    fontWeight: "600",
                    lineHeight: "1.4",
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

              {/* Modal Actions */}
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={closePaymentModal}
                  disabled={isProcessing}
                  style={{
                    flex: 1,
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    color: "#334155",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: isProcessing ? "not-allowed" : "pointer",
                  }}
                >
                  {stkStatus.state === "success" ? "Close" : "Cancel"}
                </button>

                {stkStatus.state !== "success" && (
                  <button
                    type="submit"
                    disabled={isProcessing}
                    style={{
                      flex: 2,
                      padding: "12px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: isProcessing ? "#15803d" : "#16a34a",
                      color: "#ffffff",
                      fontSize: "14px",
                      fontWeight: "700",
                      cursor: isProcessing ? "not-allowed" : "pointer",
                    }}
                  >
                    {isProcessing
                      ? "Waiting for PIN..."
                      : `Pay now (KES ${(
                          (payOption === "partial" ? Number(partialAmount) || 0 : totalBalance)
                        ).toLocaleString()})`}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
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

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(15, 23, 42, 0.6)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "16px",
  zIndex: 1000,
};

const modalBoxStyle = {
  width: "100%",
  maxWidth: "440px",
  backgroundColor: "#ffffff",
  borderRadius: "12px",
  padding: "20px",
  boxShadow: "0 10px 25px rgba(15, 23, 42, 0.2)",
};

const sectionLabelStyle = {
  display: "block",
  fontSize: "11px",
  fontWeight: "700",
  letterSpacing: "0.04em",
  color: "#64748b",
  marginBottom: "8px",
};

const fieldLabelStyle = {
  display: "block",
  fontSize: "12px",
  fontWeight: "600",
  color: "#334155",
  marginBottom: "4px",
};

const optionCardStyle = {
  padding: "12px",
  borderRadius: "8px",
  border: "2px solid #cbd5e1",
  textAlign: "left",
  cursor: "pointer",
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "14px",
  color: "#0f172a",
};

export default ViewBill;