import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { authFetch } from "../../api";
function FieldReadings(props) {
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(props?.user || props?.customer || null);
  const [mode, setMode] = useState("photo");
  const [curUser, setCurUser] = useState("");
  const [curSup, setCurSup] = useState("");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const load = () => authFetch("read_data/").then(r => (r.ok ? r.json() : [])).then(d => setList(Array.isArray(d) ? d : [])).catch(() => {});
  useEffect(() => {
    if (!props?.user && !props?.customer) load();
  }, []);
  useEffect(() => {
    const u = props?.user || props?.customer;
    if (u) selectUser(u);
  }, [props?.user, props?.customer]);
  const selectUser = u => {
    setActive(u);
    setCurUser(u?.cur_user ?? "");
    setCurSup(u?.cur_sup ?? "");
    setPhoto(null);
    setPreview(u?.img_url || null);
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
  const handlePhoto = async e => {
    const f = e.target.files?.[0];
    if (!f) return;
    const ready = f.size > 2 * 1024 * 1024 ? await resize(f) : f;
    setPhoto(ready);
    setPreview(URL.createObjectURL(ready));
  };
  const clear = () => {
    setCurUser("");
    setCurSup("");
    setPhoto(null);
    setPreview(null);
  };
  const back = () => {
    if (props?.onBack) return props.onBack();
    setActive(null);
    setPhoto(null);
    setPreview(null);
  };
  const save = async () => {
    const uid = active?.user_id || active?.id;
    if (!uid) return toast.error("No customer selected");
    if (mode === "photo" && !photo) return toast.info("Please take a meter photo first");
    if (mode === "type" && (curUser === "" || curSup === "")) return toast.info("Enter both readings");
    setSaving(true);
    try {
      if (mode === "photo") {
        const fd = new FormData();
        fd.append("user_id", uid);
        fd.append("photo", photo);
        const res = await authFetch("save_meter_photo/", { method: "POST", body: fd });
        const d = await res.json();
        if (!res.ok) return toast.error(d.error || "Upload failed");
        toast.success(d.message || "Photo saved");
      } else {
        const res = await authFetch("submit_new_reading/", { method: "POST", body: JSON.stringify({ user_id: uid, prev_user: active?.prev_user ?? 0, prev_sup: active?.prev_sup ?? 0, cur_user: Number(curUser), cur_sup: Number(curSup) }) });
        const d = await res.json();
        if (!res.ok) return toast.error(d.error || "Save failed");
        toast.success(d.message || "Reading saved");
      }
      if (props?.onSaved) props.onSaved();
      else { load(); back(); }
    } catch { toast.error("Network error"); } finally { setSaving(false); }
  };
  if (!active) {
    const shown = list.filter(u => (u?.fname || "").toLowerCase().includes(q.toLowerCase()));
    return (
      <div style={{ padding: 16, maxWidth: 420, margin: "0 auto" }}>
        <input placeholder="Search customer..." value={q} onChange={e => setQ(e.target.value)} style={{ width: "100%", padding: 10, marginBottom: 12, borderRadius: 8, border: "1px solid #ccc" }} />
        {shown.map(u => (
          <div key={u.id} onClick={() => selectUser(u)} style={{ padding: 12, marginBottom: 8, background: "#fff", borderRadius: 8, border: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", cursor: "pointer" }}>
            <span>{u.fname}</span>
            <span style={{ color: u.img_url || (u.cur_user != null && u.cur_sup != null) ? "#16a34a" : "#9ca3af" }}>{u.img_url || (u.cur_user != null && u.cur_sup != null) ? "Done" : "Pending"}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div style={{ padding: 16, maxWidth: 420, margin: "0 auto", background: "#fff", borderRadius: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <button onClick={back}>← Back</button>
        <h3>{active?.fname || "Customer"}</h3>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div><label>Prev User</label><input type="number" value={active?.prev_user ?? 0} disabled style={{ width: "100%" }} /></div>
        <div><label>Prev Sup</label><input type="number" value={active?.prev_sup ?? 0} disabled style={{ width: "100%" }} /></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
        <button onClick={() => setMode("type")} style={{ background: mode === "type" ? "#1d4ed8" : "#f3f4f6", color: mode === "type" ? "#fff" : "#111", padding: 10, borderRadius: 8, border: "none" }}>Type Reading</button>
        <button onClick={() => setMode("photo")} style={{ background: mode === "photo" ? "#1d4ed8" : "#f3f4f6", color: mode === "photo" ? "#fff" : "#111", padding: 10, borderRadius: 8, border: "none" }}>Take Meter Photo</button>
      </div>
      {mode === "photo" ? (
        <label style={{ display: "block", border: "2px dashed #3b82f6", borderRadius: 10, padding: 20, textAlign: "center", cursor: "pointer", marginBottom: 16, color: "#1d4ed8" }}>
          {preview ? <img src={preview} alt="" style={{ maxWidth: "100%", maxHeight: 180, borderRadius: 8 }} /> : "Open Camera (Max 2MB)"}
          <input type="file" accept="image/*" capture="environment" hidden onChange={handlePhoto} />
        </label>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div><label>Cur User</label><input type="number" value={curUser} onChange={e => setCurUser(e.target.value)} style={{ width: "100%" }} /></div>
          <div><label>Cur Sup</label><input type="number" value={curSup} onChange={e => setCurSup(e.target.value)} style={{ width: "100%" }} /></div>
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <button onClick={clear} style={{ padding: 12, borderRadius: 8, border: "1px solid #ccc", background: "#f9fafb" }}>Clear</button>
        <button onClick={save} disabled={saving} style={{ padding: 12, borderRadius: 8, border: "none", background: "#16a34a", color: "#fff" }}>{saving ? "Saving..." : "Save"}</button>
      </div>
    </div>
  );
}
export default FieldReadings;