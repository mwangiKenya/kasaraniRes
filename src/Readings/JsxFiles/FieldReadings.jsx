import React, { useState } from "react";
import { toast } from "react-toastify";
import { authFetch } from "../../api";
function FieldReadings({ user, onBack, onSaved }) {
  const [mode, setMode] = useState("photo");
  const [curUser, setCurUser] = useState(user.cur_user ?? "");
  const [curSup, setCurSup] = useState(user.cur_sup ?? "");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(user.img_url || null);
  const [saving, setSaving] = useState(false);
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
    const f = e.target.files[0];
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
  const save = async () => {
    const uid = user.user_id || user.id;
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
        const res = await authFetch("submit_new_reading/", { method: "POST", body: JSON.stringify({ user_id: uid, prev_user: user.prev_user, prev_sup: user.prev_sup, cur_user: Number(curUser), cur_sup: Number(curSup) }) });
        const d = await res.json();
        if (!res.ok) return toast.error(d.error || "Save failed");
        toast.success(d.message || "Reading saved");
      }
      if (onSaved) onSaved();
    } catch { toast.error("Network error"); } finally { setSaving(false); }
  };
  return (
    <div style={{ padding: 16, maxWidth: 420, margin: "0 auto", background: "#fff", borderRadius: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <button onClick={onBack}>← Back</button>
        <h3>{user.fname}</h3>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div><label>Prev User</label><input type="number" value={user.prev_user ?? 0} disabled style={{ width: "100%" }} /></div>
        <div><label>Prev Sup</label><input type="number" value={user.prev_sup ?? 0} disabled style={{ width: "100%" }} /></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
        <button onClick={() => setMode("type")} style={{ background: mode === "type" ? "#1d4ed8" : "#f3f4f6", color: mode === "type" ? "#fff" : "#111", padding: 10, borderRadius: 8, border: "none" }}>Type Reading</button>
        <button onClick={() => setMode("photo")} style={{ background: mode === "photo" ? "#1d4ed8" : "#f3f4f6", color: mode === "photo" ? "#fff" : "#111", padding: 10, borderRadius: 8, border: "none" }}>Take Meter Photo</button>
      </div>
      {mode === "photo" ? (
        <label style={{ display: "block", border: "2px dashed #3b82f6", borderRadius: 10, padding: 20, textAlign: "center", cursor: "pointer", marginBottom: 16, color: "#1d4ed8" }}>
          {preview ? <img src={preview} alt="" style={{ maxWidth: "100%", maxHeight: 180, borderRadius: 8 }} /> : "Open Camera (Auto-Resize < 2MB)"}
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