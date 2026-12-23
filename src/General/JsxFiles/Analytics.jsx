import styles from "../CssFiles/Analytics.module.css";
import React, { useEffect, useState, useCallback } from "react";
import { authFetch } from "../../api";

const C = { blue: "#2563EB", purple: "#7C3AED", green: "#059669", amber: "#D97706", red: "#DC2626", cyan: "#0891B2" };
const LEGACY = ["total_units/", "total_bal/", "total_bill/", "total_paid/", "total_cust/", "penalty/"];
const get = async (path) => {
  const res = await authFetch(path);
  if (!res.ok) throw new Error(`Failed to fetch ${path}`);
  return res.json();
};
const kes = (n) => new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Number(n) || 0);
const num = (n) => new Intl.NumberFormat("en-KE").format(Number(n) || 0);

function Analytics(props) {
  const [units_used, setUnitsUsed] = useState(0);
  const [bills, setBills] = useState(0);
  const [customers, setCustomers] = useState(0);
  const [paid, setPaid] = useState(0);
  const [bal, setBal] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState({});
  const agency = localStorage.getItem("agency");

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await Promise.all(LEGACY.map(get));
      setUnitsUsed(r[0].total_units || 0);
      setBal(r[1].total_bal || 0);
      setBills(r[2].total_bill || 0);
      setPaid(r[3].total_paid || 0);
      setCustomers(r[4].total_cust || 0);
      setPenalty(r[5].penalty || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    authFetch(`get-info-data/?agency=${agency}`)
      .then(res => res.json())
      .then(setInfo)
      .catch(err => console.log("Failed to get info:", err));
  }, [agency]);

  if (loading) {
    return <div className={styles.loadingContainer}>Loading metrics...</div>;
  }

  const balance = bills - paid;
  const cur_rev = Number(bills) - Number(bal)
  const avgConsp = (units_used / customers).toFixed(2);
  const rev_total = Number(bills) + Number(bal) + Number(penalty)
  const pct_paid = (Number(paid) / Number(rev_total) * 100).toFixed(2);
  const avg_bill = (Number(rev_total) / Number(customers)).toFixed(2);
  const eff_rate = (Number(cur_rev) / Number(units_used)).toFixed(2);
  const metricsData = [
    { name: "Total Customers", value: customers, formatted: num(customers), color: C.blue },
    { name: "Previous Balance", value: bal, formatted: kes(bal), color: C.purple },
    { name: "Penalty & Disc", value: penalty, formatted: kes(penalty), color: C.cyan},
    { name: "Current Revenue", value: cur_rev, formatted: kes(cur_rev), color: C.blue },
    { name: "Total Revenue", value: rev_total, formatted: kes(rev_total), color: C.green },
    { name: "Average Bill", value: avg_bill, formatted: kes(avg_bill), color: C.amber },
    { name: "Effective Rate", value: eff_rate, formatted: kes(eff_rate), color: C.amber },
    { name: "Amount Paid", value: paid, formatted: kes(paid), color: C.amber },
    { name: "Percentage Paid", value: pct_paid, formatted: kes(pct_paid), color: C.amber },
    { name: "Outstanding Balance", value: balance, formatted: kes(balance), color: C.red },
    { name: "Units Consumed", value: units_used, formatted: `${num(units_used)} m³`, color: C.cyan },
    { name: "Avg Consumption", value: avgConsp, formatted: `${num(avgConsp)} m³`, color: C.cyan},
  ];

  return (
    <>
      <h4 className={styles.guidePnt}>Business Information</h4>
      <div className={styles.dataUploada}>
        <p className={styles.metricName}>Name: {info.name}</p>
        <p className={styles.metricName}>Phone: {info.phone}</p>
        <p className={styles.metricName}>Email: {info.email}</p>
        <p className={styles.metricName}>Status: {info.status}</p>
        <p className={styles.metricName}>County: {info.county}</p>
        <p className={styles.metricName}>Town: {info.town}</p>
        <p className={styles.metricName}>Street: {info.street}</p>
        <p className={styles.metricName}>Type: {info.btype}</p>
        <p className={styles.guidePnta}>You have a one month free trial</p>
      </div>
      <h4 className={styles.guidePnt}>Summary</h4>
      <div className={styles.container}>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.metricsGrid}>
          {metricsData.map((metric) => (
            <div className={styles.metricCard} key={metric.name}>
              <div className={styles.metricTop}>
                <span className={styles.metricName}>{metric.name}</span>
              </div>
              <strong className={styles.metricValue}>{metric.formatted}</strong>
            </div>
          ))}
        </div>
      </div>
      <h4 className={styles.guidePnt}>Quick Actions</h4>
      <div className={styles.DwnBtn}>
        <button className={styles.downloadSum} onClick={() => props.setActiveView("hist")}>Readings History</button>
        <button className={styles.downloadSum} onClick={() => props.setActiveView("payhist")}>Payment Statements</button>
      </div>
    </>
  );
}

export default Analytics;