import React, { useEffect, useState } from "react";
import styles from "../CssFiles/FieldReadings.module.css";
import { toast } from "react-toastify";
import { authFetch } from "../../api";
function FieldReadings() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(null);
  const [mode, setMode] = useState("type");
  const [editable, setEditable] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => authFetch("read_data/").then(r => (r.ok ? r.json() : Promise.reject())).then(d => {
    setRows(d);
    if (active) setActive(d.find(x => x.id === active.id) || null);
  }).catch(() => toast.error("Failed to fetch users"));
  useEffect(() => { load(); }, []);
  const pick = r => {
    setActive(r);
    setMode("type");
    setPhoto(null);
    setPreview("");
    setEditable(r.cur_user == null && r.cur_sup == null);
  };
  const onFile = e => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { e.target.value = ""; return toast.error("Max image size is 2MB"); }
    setPhoto(f);
    setPreview(URL.createObjectURL(f));
  };
  const clear = () => {
    setActive(p => ({ ...p, cur_user: null, cur_sup: null }));
    setPhoto(null);
    setPreview("");
    setEditable(true);
  };
  const save = async () => {
    if (!active || busy) return;
    const uid = active.user_id || active.id;
    if (mode === "photo") {
      if (!photo) return toast.info("Please capture a meter photo");
      setBusy(true);
      try {
        const fd = new FormData();
        fd.append("user_id", uid);
        fd.append("photo", photo);
        const res = await authFetch("save_meter_photo/", { method: "POST", body: fd });
        const d = await res.json();
        if (res.ok) { toast.success("Meter photo saved"); setPhoto(null); load(); } else toast.error(d.error || "Photo upload failed");
      } catch { toast.error("Network error"); }
      return setBusy(false);
    }
    if (active.cur_user == null || active.cur_sup == null) return toast.info("Enter both User and Sup readings");
    if (active.cur_user < active.prev_user || active.cur_sup < active.prev_sup) return toast.info("Current readings must be greater than previous");
    setBusy(true);
    try {
      const res = await authFetch("submit_new_reading/", { method: "POST", body: JSON.stringify({ user_id: uid, prev_user: active.prev_user, prev_sup: active.prev_sup, cur_user: active.cur_user, cur_sup: active.cur_sup }) });
      const d = await res.json();
      if (res.ok) { toast.success("Reading saved"); setEditable(false); load(); } else toast.error(d.error || "Request failed");
    } catch { toast.error("Network error"); }
    setBusy(false);
  };
  const filtered = rows.filter(r => (r.fname || "").toLowerCase().includes(search.toLowerCase()));
  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <h2>AquaLedger Field</h2>
        <span>{rows.filter(r => r.cur_user != null).length}/{rows.length} Read</span>
      </div>
      {!active ? (
        <div className={styles.card}>
          <input className={styles.search} type="search" placeholder="Search customer by name..." value={search} onChange={e => setSearch(e.target.value)} />
          <div className={styles.list}>
            {filtered.map(r => (
              <div key={r.id} className={styles.item} onClick={() => pick(r)}>
                <div>
                  <strong>{r.fname}</strong>
                  <small>Prev: {r.prev_user ?? 0} / {r.prev_sup ?? 0}</small>
                </div>
                <span className={r.cur_user != null ? styles.done : styles.pending}>{r.cur_user != null ? `${r.cur_user} / ${r.cur_sup}` : "Pending"}</span>
              </div>
            ))}
            {!filtered.length && <p className={styles.empty}>No customers found</p>}
          </div>
        </div>
      ) : (
        <div className={styles.card}>
          <div className={styles.topRow}>
            <button className={styles.backBtn} onClick={() => setActive(null)}>← Back</button>
            <h3>{active.fname}</h3>
          </div>
          <div className={styles.grid}>
            <div><label>Prev User</label><input type="number" value={active.prev_user ?? ""} disabled /></div>
            <div><label>Prev Sup</label><input type="number" value={active.prev_sup ?? ""} disabled /></div>
          </div>
          <div className={styles.toggle}>
            <button className={mode === "type" ? styles.activeTab : ""} onClick={() => setMode("type")}>Type Reading</button>
            <button className={mode === "photo" ? styles.activeTab : ""} onClick={() => setMode("photo")}>Take Meter Photo</button>
          </div>
          {mode === "type" ? (
            <div className={styles.grid}>
              <div><label>Cur User</label><input type="number" inputMode="numeric" disabled={!editable} value={active.cur_user ?? ""} onChange={e => setActive({ ...active, cur_user: e.target.value === "" ? null : Number(e.target.value) })} /></div>
              <div><label>Cur Sup</label><input type="number" inputMode="numeric" disabled={!editable} value={active.cur_sup ?? ""} onChange={e => setActive({ ...active, cur_sup: e.target.value === "" ? null : Number(e.target.value) })} /></div>
            </div>
          ) : (
            <div className={styles.photoBox}>
              <label className={styles.camBtn}>
                {preview ? "Retake Meter Photo" : "Open Camera (Max 2MB)"}
                <input type="file" accept="image/*" capture="environment" onChange={onFile} hidden />
              </label>
              {preview && <img src={preview} alt="Meter" className={styles.preview} />}
            </div>
          )}
          <div className={styles.actions}>
            <button className={styles.clearBtn} onClick={clear} disabled={busy}>Clear</button>
            <button className={styles.saveBtn} onClick={save} disabled={busy}>{busy ? "Saving..." : "Save"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
export default FieldReadings;