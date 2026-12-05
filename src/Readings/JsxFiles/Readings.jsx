import React, { useEffect, useState } from "react";
import styles from "../CssFiles/Readings.module.css";
import { toast } from "react-toastify";
import { authFetch, downloadFile } from "../../api";
function Readings(props) {
  const [rows, setRows] = useState([]);
  const [customers, setCustomers] = useState(0);
  const [file, setFile] = useState(null);
  const load = () => authFetch("read_data/").then(r => (r.ok ? r.json() : Promise.reject(new Error("Request failed")))).then(setRows).catch(e => toast.error(`Failed to fetch data: ${e.message}`));
  useEffect(() => {
    load();
    authFetch("total_cust/").then(r => r.json()).then(d => setCustomers(d.total_cust || 0)).catch(() => {});
  }, []);
  const send = async (path, init, msg) => {
    try {
      const res = await authFetch(path, { method: "POST", ...init });
      const data = await res.json();
      if (res.ok) { toast.success(msg || data.message); load(); } else toast.error(data.error || "Request failed");
    } catch { toast.error("Network error"); }
  };
  const edit = (id, f, v) => setRows(rs => rs.map(r => (r.id === id ? { ...r, [f]: v === "" ? null : Number(v) } : r)));
  const [editable, setEditable] = useState({});
  const save = r => {
    if (r.cur_user != null && r.cur_sup != null && (r.cur_user < r.prev_user || r.cur_sup < r.prev_sup)) return toast.info("Current readings must be greater than previous");
    setEditable(p => ({ ...p, [r.id]: false }));
    send("submit_new_reading/", { body: JSON.stringify({ user_id: r.user_id || r.id, prev_user: r.prev_user, prev_sup: r.prev_sup, cur_user: r.cur_user, cur_sup: r.cur_sup }) }, "Reading saved");
  };
  const genLivebills = () => {
  const valid = rows.filter(r => r.cur_user != null && r.cur_sup != null);
  if (!valid.length) return toast.info("No complete readings");
  if (valid.some(r => r.cur_user < r.prev_user || r.cur_sup < r.prev_sup)) return toast.info("Current reading cannot be smaller than previous");
  if (!window.confirm(`Generate bills for ${valid.length} users? Live bills cannot be edited after you submit.`)) return;
  send("gen-live-bills/", { body: JSON.stringify(valid.map(({ id, user_id, prev_user, prev_sup, cur_user, cur_sup }) => ({ user_id: user_id || id, prev_user, prev_sup, cur_user, cur_sup }))) }, "Bills generated");
 };
  const upload = () => {
    if (!file) return toast.info("Please select a file first");
    const fd = new FormData();
    fd.append("file", file);
    send("upload_readings_excel/", { body: fd }, "Readings uploaded");
  };
  const shift = () => window.confirm("Move current readings to previous and clear current readings?") && send("shift_readings/", {});
  const download = () => downloadFile("download_readings_template/", "readings_template.xlsx").then(ok => ok || toast.error("Download failed"));
  const status = r => {
    if (r.cur_user == null || r.cur_sup == null) return "No Reading";
    if (!r.cur_user) return "Invalid";
    const s = r.cur_sup - r.prev_sup;
    return s && Math.abs(((s - (r.cur_user - r.prev_user)) / s) * 100) <= 5 ? "Good" : "Leakage";
  };
  //const num = (r, f) => <input type="number" className={styles.wateruserInput} value={r[f] ?? ""} onChange={e => edit(r.id, f, e.target.value)} />;
  const num = (r, f, d = false) => <input type="number" className={styles.wateruserInput} value={r[f] ?? ""} disabled={d} onChange={e => edit(r.id, f, e.target.value)} />;
  return (
    <div className={styles.tableContainer}>
      <div className={styles.dataUpload}>
        <button onClick={download}>Get readings template</button>
        <input type="file" accept=".xlsx,.xls" onChange={e => setFile(e.target.files[0])} />
        <button onClick={upload}>Submit readings</button>
        <button onClick={() => props.setActiveView("liveread")}>Live bill data</button>
        <button onClick={genLivebills}>Generate bills</button>
      </div>
      <table className={styles.readingsTable}>
        <thead>
          <tr>
            <th colSpan={1}>User Data</th>
            <th colSpan={2}>Prev Read</th>
            <th colSpan={2}>Cur Read</th>
            <th colSpan={3}>Action</th>
          </tr>
          <tr>
            <th>Name</th>
            <th>User</th>
            <th>Sup</th>
            <th>User</th>
            <th>Sup</th>
            <th>Status</th>
            <th>Update</th>
            <th>Save</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td>{r.fname}</td>
              <td>{r.prev_user}</td>
              <td>{r.prev_sup}</td>
              <td>{num(r, "cur_user", !editable[r.id])}</td>
              <td>{num(r, "cur_sup", !editable[r.id])}</td>
              <td>{status(r)}</td>
              <td><button className={styles.saveButton} onClick={() => { setRows(rs => rs.map(row => row.id === r.id ? { ...row, cur_user: null, cur_sup: null } : row)); setEditable(p => ({ ...p, [r.id]: true })); }}>Clear</button></td>
              <td><button className={styles.saveButton} onClick={() => save(r)}>Save</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export default Readings;