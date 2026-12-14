import React, { useEffect, useState } from "react";
import styles from "../CssFiles/Readings.module.css";
import { toast } from "react-toastify";
import { authFetch, downloadFile } from "../../api";
function Readings(props) {
  const [rows, setRows] = useState([]);
  const [customers, setCustomers] = useState(0);
  const [file, setFile] = useState(null);
  const [editable, setEditable] = useState({});
  const [selected, setSelected] = useState([]);
  const [preview, setPreview] = useState(null);
  const [photos, setPhotos] = useState({});
  const load = () => authFetch("read_data/").then(r => (r.ok ? r.json() : Promise.reject(new Error("Request failed")))).then(d => { setRows(d); setSelected([]); }).catch(e => toast.error(`Failed to fetch data: ${e.message}`));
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
  const resize = f => new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 1280 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * s;
      c.height = img.height * s;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => res(new File([b], "m.jpg", { type: "image/jpeg" })), "image/jpeg", 0.75);
    };
    img.src = URL.createObjectURL(f);
  });
  const onPhoto = async (id, e) => {
    const f = e.target.files[0];
    if (!f) return;
    const resized = f.size > 2097152 ? await resize(f) : f;
    setPhotos(p => ({ ...p, [id]: resized }));
    toast.info("Photo ready. Click Save to submit.");
  };
  const edit = (id, f, v) => setRows(rs => rs.map(r => (r.id === id ? { ...r, [f]: v === "" ? null : Number(v) } : r)));
  const save = async r => {
    if (r.cur_user != null && r.cur_sup != null && (r.cur_user < r.prev_user || r.cur_sup < r.prev_sup)) return toast.info("Current readings must be greater than previous");
    const uid = r.user_id || r.id;
    if (photos[r.id]) {
      const fd = new FormData();
      fd.append("user_id", uid);
      fd.append("photo", photos[r.id]);
      await send("save_meter_photo/", { body: fd }, "Photo uploaded");
      setPhotos(p => { const n = { ...p }; delete n[r.id]; return n; });
    }
    if (r.cur_user != null || r.cur_sup != null) {
      setEditable(p => ({ ...p, [r.id]: false }));
      await send("submit_new_reading/", { body: JSON.stringify({ user_id: uid, prev_user: r.prev_user, prev_sup: r.prev_sup, cur_user: r.cur_user, cur_sup: r.cur_sup }) }, "Reading saved");
    }
  };
  const toggleOne = id => setSelected(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));
  const toggleAll = e => setSelected(e.target.checked ? rows.map(r => r.id) : []);
  const genLivebills = () => {
    const picked = rows.filter(r => selected.includes(r.id));
    if (!picked.length) return toast.info("Please select at least one user");
    const valid = picked.filter(r => r.cur_user != null && r.cur_sup != null);
    if (!valid.length) return toast.info("No complete readings among selected users");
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
  const num = (r, f, d = false) => <input type="number" className={styles.wateruserInput} value={r[f] ?? ""} disabled={d} onChange={e => edit(r.id, f, e.target.value)} />;
  return (
    <div className={styles.tableContainer}>
      <div className={styles.dataUpload}>
        <button onClick={download}>Get readings template</button>
        <input type="file" accept=".xlsx,.xls" onChange={e => setFile(e.target.files[0])} />
        <button onClick={upload}>Submit readings</button>
        <button onClick={() => props.setActiveView("liveread")}>Live bill data</button>
        <button onClick={genLivebills}>Generate bills</button>
        <button onClick={shift}>Shift readings</button>
      </div>
      <table className={styles.readingsTable}>
        <thead>
          <tr>
            <th colSpan={2}>User Data</th>
            <th colSpan={2}>Prev Read</th>
            <th colSpan={3}>Cur Read</th>
            <th colSpan={3}>Action</th>
          </tr>
          <tr>
            <th><input type="checkbox" checked={rows.length > 0 && selected.length === rows.length} onChange={toggleAll} /></th>
            <th>Name</th>
            <th>User</th>
            <th>Sup</th>
            <th>User</th>
            <th>Sup</th>
            <th>Photo</th>
            <th>Status</th>
            <th>Update</th>
            <th>Save</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => {
            const thumb = photos[r.id] ? URL.createObjectURL(photos[r.id]) : r.img_url;
            return (
              <tr key={r.id}>
                <td><input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleOne(r.id)} /></td>
                <td>{r.fname}</td>
                <td>{r.prev_user}</td>
                <td>{r.prev_sup}</td>
                <td>{num(r, "cur_user", !editable[r.id])}</td>
                <td>{num(r, "cur_sup", !editable[r.id])}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
                    {thumb && <img src={thumb} alt="" onClick={() => setPreview(thumb)} style={{ width: 34, height: 34, objectFit: "cover", borderRadius: 4, cursor: "pointer" }} />}
                    <label style={{ cursor: "pointer" }}>
                      📷
                      <input type="file" accept="image/*" capture="environment" hidden onChange={e => onPhoto(r.id, e)} />
                    </label>
                  </div>
                </td>
                <td>{status(r)}</td>
                <td><button className={styles.saveButton} onClick={() => { setRows(rs => rs.map(row => row.id === r.id ? { ...row, cur_user: null, cur_sup: null } : row)); setEditable(p => ({ ...p, [r.id]: true })); }}>Clear</button></td>
                <td><button className={styles.saveButton} onClick={() => save(r)}>Save</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {preview && (
        <div onClick={() => setPreview(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000, cursor: "pointer" }}>
          <img src={preview} alt="" style={{ maxWidth: "90vw", maxHeight: "85vh", borderRadius: 8 }} />
        </div>
      )}
    </div>
  );
}
export default Readings;