
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { authFetch } from "../../api";
import styles from "../CssFiles/FieldReadings.module.css";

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
      else {
        load();
        back();
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  if (!active) {
    const shown = list.filter(u => (u?.fname || "").toLowerCase().includes(q.toLowerCase()));

    return (
      <div className={styles.wrap}>
        <input
          placeholder="Search customer..."
          value={q}
          onChange={e => setQ(e.target.value)}
          className={styles.search}
        />

        <div className={styles.list}>
          {shown.map(u => (
            <div
              key={u.id}
              onClick={() => selectUser(u)}
              className={styles.item}
            >
              <span>
                <strong>{u.fname}</strong>
              </span>

              <span className={u.img_url || (u.cur_user != null && u.cur_sup != null) ? styles.done : styles.pending}>
                {u.img_url || (u.cur_user != null && u.cur_sup != null) ? "Done" : "Pending"}
              </span>
            </div>
          ))}

          {shown.length === 0 && (
            <div className={styles.empty}>
              No customers found
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.wrap} ${styles.card}`}>
      <div className={styles.topRow}>
        <button onClick={back} className={styles.backBtn}>
          ← Back
        </button>

        <h3>{active?.fname || "Customer"}</h3>
      </div>

      <div className={styles.grid}>
        <div>
          <label>Prev User</label>
          <input
            type="number"
            value={active?.prev_user ?? 0}
            disabled
          />
        </div>

        <div>
          <label>Prev Sup</label>
          <input
            type="number"
            value={active?.prev_sup ?? 0}
            disabled
          />
        </div>
      </div>

      <div className={styles.toggle}>
        <button
          onClick={() => setMode("type")}
          className={mode === "type" ? styles.activeTab : ""}
        >
          Type Reading
        </button>

        <button
          onClick={() => setMode("photo")}
          className={mode === "photo" ? styles.activeTab : ""}
        >
          Take Meter Photo
        </button>
      </div>

      {mode === "photo" ? (
        <label className={styles.camBtn}>
          {preview ? (
            <img
              src={preview}
              alt=""
              className={styles.preview}
            />
          ) : (
            "Open Camera (Max 2MB)"
          )}

          <input
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={handlePhoto}
          />
        </label>
      ) : (
        <div className={styles.grid}>
          <div>
            <label>Cur User</label>
            <input
              type="number"
              value={curUser}
              onChange={e => setCurUser(e.target.value)}
            />
          </div>

          <div>
            <label>Cur Sup</label>
            <input
              type="number"
              value={curSup}
              onChange={e => setCurSup(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className={styles.actions}>
        <button
          onClick={clear}
          className={styles.clearBtn}
        >
          Clear
        </button>

        <button
          onClick={save}
          disabled={saving}
          className={styles.saveBtn}
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}

export default FieldReadings;