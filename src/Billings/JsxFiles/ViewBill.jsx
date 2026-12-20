import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import mainUrl from "../../api";


function ViewBill() {
  const { token } = useParams();
  const [billData, setBillData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);

  useEffect(() => {
    const fetchPublicBill = async () => {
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
    };

    if (token) fetchPublicBill();
  }, [token]);

  const copyAccountNumber = (text, idx) => {
    navigator.clipboard.writeText(String(text));
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 5000);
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


  return (
    <div style={pageStyle}>
      {/* Print styling so "Save as PDF" hides buttons and prints cleanly */}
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

        {/* Payment Instructions with One-Tap Copy */}
        <h3 style={{ fontSize: "15px", color: "#0f172a", marginBottom: "10px" }}>
          How to Pay
        </h3>

        {payments.length === 0 ? (
          <p style={{ fontSize: "13px", color: "#64748b" }}>
            Contact your water provider for payment details.
          </p>
        ) : (
          <div style={{ display: "grid", gap: "10px", marginBottom: "20px" }}>
            {payments.map((p, idx) => (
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
                    onClick={() => copyAccountNumber(p.acc_num, idx)}
                    style={{
                      backgroundColor: copiedIndex === idx ? "#16a34a" : "#e2e8f0",
                      color: copiedIndex === idx ? "#ffffff" : "#0f172a",
                      border: "none",
                      borderRadius: "6px",
                      padding: "7px 12px",
                      fontSize: "12px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    {copiedIndex === idx ? "Processing..." : "Click to pay"}
                  </button>
                )}
              </div>
            ))}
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