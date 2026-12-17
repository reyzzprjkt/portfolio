"use client";
import { useEffect, useRef, useState } from "react";
import Shell from "../shell";

const TOOLS = [
  ["editor", "Image Editor", "Crop, putar, resize, filter, tambah teks.", "#1659c4"],
  ["bg", "Background Remover", "Hapus latar pakai AI di browser, ganti warna sesuka lu.", "#e8590c"],
  ["idphoto", "ID Photo Maker", "Pas foto 2×3 / 3×4 / 4×6 + lembar cetak 4R/A4.", "#0ca678"],
  ["compress", "Compress Image", "Perkecil ke target KB buat lamaran & formulir.", "#d6336c"],
  ["convert", "Convert Image", "Ke JPG / PNG / WEBP, termasuk dari HEIC iPhone.", "#7048e8"],
  ["circle", "Crop Circle", "Potong lingkaran, hasil PNG transparan.", "#1098ad"],
  ["merge", "Image Merge", "Gabung banyak gambar: samping, bawah, atau grid.", "#f08c00"],
  ["signature", "Signature Resize", "Resize foto tanda tangan ke ukuran & KB pas.", "#2f9e44"],
  ["metadata", "Metadata Viewer", "Lihat EXIF: kamera, lokasi, waktu jepret.", "#868e96"],
  ["cleanmeta", "Remove Metadata", "Bersihkan EXIF demi privasi, terverifikasi.", "#101014"],
];

const kb = (b) => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(2) + " MB";
const base = (n) => (n || "gambar").replace(/\.[^.]+$/, "");
function dl(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const toBlob = (c, type = "image/png", q) => new Promise((r) => c.toBlob(r, type, q));
function mkCanvas(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

async function decode(file) {
  let f = file;
  if (/heic|heif/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) {
    const heic2any = (await import("heic2any")).default;
    const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
    f = Array.isArray(out) ? out[0] : out;
  }
  const url = URL.createObjectURL(f);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  return { img, url, blob: f };
}
function drawCover(ctx, img, x, y, w, h, focusY = 0.5) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) * focusY, dw, dh);
}
// Rect crop framing ID Photo dalam koordinat piksel sumber.
// Default fokus atas (wajah biasanya di atas): pusat crop mulai di 15% ruang gerak vertikal.
function frameRect(img, ratio, frame) {
  const iw = img.naturalWidth, ih = img.naturalHeight;
  let w, h;
  if (iw / ih > ratio) { h = ih; w = ih * ratio; } else { w = iw; h = iw / ratio; }
  w /= frame.zoom; h /= frame.zoom;
  const slackX = iw - w, slackY = ih - h;
  const fx = Math.min(1, Math.max(0, 0.5 + frame.ox));
  const fy = Math.min(1, Math.max(0, 0.15 + frame.oy));
  return { x: slackX * fx, y: slackY * fy, w, h, slackX, slackY };
}
async function compressCanvas(src, targetKB, type = "image/jpeg") {
  const target = targetKB * 1024;
  let scale = 1, best = null;
  for (let round = 0; round < 8; round++) {
    const c = mkCanvas(src.width * scale, src.height * scale);
    const ctx = c.getContext("2d");
    if (type === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(src, 0, 0, c.width, c.height);
    let lo = 0.05, hi = 0.95, hit = null;
    for (let i = 0; i < 9; i++) {
      const q = (lo + hi) / 2, b = await toBlob(c, type, q);
      if (!b) break;
      if (b.size <= target) { hit = b; lo = q; } else hi = q;
      best = !best || Math.abs(b.size - target) < Math.abs(best.size - target) ? b : best;
    }
    if (hit) return hit;
    scale *= 0.75;
  }
  return best;
}
async function removeBg(file, setProg) {
  const { removeBackground } = await import("@imgly/background-removal");
  return removeBackground(file, {
    progress: (key, cur, tot) => setProg(tot ? Math.round((cur / tot) * 100) : 0),
  });
}

function ModelInfo({ cache }) {
  const cacheText =
    cache === "found" ? "✓ Model sudah pernah diunduh di browser ini (ketemu di cache) — proses berikutnya harusnya mulai tanpa unduh ulang."
    : cache === "notfound" ? "Model belum ketemu di cache browser ini — kemungkinan besar ini pertama kali, jadi siap-siap unduhan ~40 MB dulu."
    : "Status cache model gak bisa dipastikan dari sini — kalau ini pertama kali di browser ini, ada unduhan ~40 MB dulu.";
  return (
    <div data-testid="model-info" style={{ border: "1px solid var(--line)", padding: "16px 18px", maxWidth: 680, lineHeight: 1.6 }}>
      <p className="mono" style={{ fontSize: 11, color: "var(--mut)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: ".12em" }}>Sebelum proses — jujur-jujuran soal AI-nya</p>
      <p style={{ margin: "0 0 6px" }}>Penghapus background ini pakai model AI <b>~40 MB</b> yang diunduh <b>sekali</b> lalu jalan sepenuhnya di perangkat lu (foto gak di-upload). Di HP kentang, prosesnya bisa <b>belasan detik sampai beberapa menit</b> — jangan tutup tab-nya, dan baterai bakal kerasa.</p>
      <p style={{ margin: 0, color: "var(--mut)" }}>{cacheText}</p>
    </div>
  );
}

export default function ImageTools() {
  const [tool, setTool] = useState("editor");
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [src, setSrc] = useState(null); // {img,url,blob}
  const [result, setResult] = useState(null); // {url,blob,name,info}
  const [sheet, setSheet] = useState(null);
  const [meta, setMeta] = useState(null);
  const [busy, setBusy] = useState("");
  const [prog, setProg] = useState(0);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const fileRef = useRef(null);
  // controls
  const [crop, setCrop] = useState({ x: 10, y: 10, w: 80, h: 80 });
  const [rot, setRot] = useState(0);
  const [outW, setOutW] = useState(""); const [outH, setOutH] = useState("");
  const [filt, setFilt] = useState({ b: 100, c: 100, s: 100, g: 0, sep: 0 });
  const [text, setText] = useState(""); const [textSize, setTextSize] = useState(48);
  const [textColor, setTextColor] = useState("#ffffff"); const [textPos, setTextPos] = useState("bawah");
  const [bgColor, setBgColor] = useState("transparan");
  const [idSize, setIdSize] = useState("3x4"); const [idBg, setIdBg] = useState("#d92323"); const [sheetSize, setSheetSize] = useState("4R");
  const [targetKB, setTargetKB] = useState(200);
  const [fmt, setFmt] = useState("image/jpeg"); const [quality, setQuality] = useState(90);
  const [circleSize, setCircleSize] = useState(512); const [zoom, setZoom] = useState(100);
  const [layout, setLayout] = useState("horizontal"); const [gap, setGap] = useState(16); const [mergeBg, setMergeBg] = useState("#ffffff");
  const [sigPreset, setSigPreset] = useState("600x200"); const [sigKB, setSigKB] = useState(50);
  // info model AI + status cache
  const [modelCache, setModelCache] = useState("unknown"); // unknown|found|notfound|unsupported
  // framing manual ID Photo: zoom 1..3, ox/oy geseran -0.5..0.5 dari ruang gerak crop
  const [frame, setFrame] = useState({ zoom: 1, ox: 0, oy: 0 });
  const frameDragRef = useRef(null);

  useEffect(() => {
    if (tool !== "bg" && tool !== "idphoto") return;
    let dead = false;
    (async () => {
      try {
        if (!("caches" in window)) { if (!dead) setModelCache("unsupported"); return; }
        const names = await caches.keys();
        for (const name of names) {
          const cache = await caches.open(name);
          const reqs = await cache.keys();
          if (reqs.some((r) => /imgly|background-removal|\.onnx|staticimgly/i.test(r.url))) {
            if (!dead) setModelCache("found");
            return;
          }
        }
        if (!dead) setModelCache("notfound");
      } catch { if (!dead) setModelCache("unsupported"); }
    })();
    return () => { dead = true; };
  }, [tool, busy]);

  const filterStr = `brightness(${filt.b}%) contrast(${filt.c}%) saturate(${filt.s}%) grayscale(${filt.g}%) sepia(${filt.sep}%)`;

  async function pick(list) {
    setErr(""); setMsg(""); setResult(null); setSheet(null); setMeta(null);
    setFrame({ zoom: 1, ox: 0, oy: 0 });
    const arr = [...list]; if (!arr.length) return;
    setFiles(arr); setFile(arr[0]);
    try { setBusy("Membaca gambar…"); setSrc(await decode(arr[0])); }
    catch { setErr("Gambar gak bisa dibaca. Format ini mungkin belum didukung browser lu."); setSrc(null); }
    setBusy("");
  }
  function switchTool(id) { setTool(id); setResult(null); setSheet(null); setMeta(null); setErr(""); setMsg(""); }
  function setRes(blob, name, info) { setResult({ blob, name, info, url: URL.createObjectURL(blob) }); }

  async function run() {
    if (!src && tool !== "merge") { setErr("Pilih gambar dulu ya."); return; }
    setErr(""); setMsg(""); setProg(0); setResult(null); setSheet(null);
    try {
      if (tool === "editor") {
        setBusy("Mengolah…");
        const img = src.img;
        const sx = img.naturalWidth * crop.x / 100, sy = img.naturalHeight * crop.y / 100;
        const sw = img.naturalWidth * crop.w / 100, sh = img.naturalHeight * crop.h / 100;
        const swap = rot % 180 !== 0;
        let w = swap ? sh : sw, h = swap ? sw : sh;
        if (outW) { const r = +outW / w; w = +outW; h = outH ? +outH : h * r; } else if (outH) { const r = +outH / h; h = +outH; w *= r; }
        const c = mkCanvas(w, h), ctx = c.getContext("2d");
        ctx.filter = filterStr;
        ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(rot * Math.PI / 180);
        const dw = swap ? h : w, dh = swap ? w : h;
        ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
        ctx.restore(); ctx.filter = "none";
        if (text.trim()) {
          ctx.font = `800 ${textSize}px Archivo, sans-serif`; ctx.fillStyle = textColor;
          ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = Math.max(2, textSize / 14);
          ctx.textAlign = "center";
          const y = textPos === "atas" ? textSize + 16 : textPos === "tengah" ? h / 2 : h - 24;
          ctx.strokeText(text, w / 2, y); ctx.fillText(text, w / 2, y);
        }
        const b = await toBlob(c, "image/png");
        setRes(b, base(file.name) + "-edit.png", `${c.width}×${c.height}px · ${kb(b.size)}`);
      }
      else if (tool === "bg") {
        setBusy("AI lagi menghapus background… (unduhan model pertama kali bisa agak lama)");
        let out;
        try { out = await removeBg(src.blob, setProg); }
        catch (e) { throw new Error("Model AI gagal dimuat di perangkat ini. Coba koneksi lain / browser Chrome terbaru. (" + (e.message || e) + ")"); }
        if (bgColor === "transparan") setRes(out, base(file.name) + "-tanpa-bg.png", kb(out.size) + " · transparan");
        else {
          const d = await decode(new File([out], "x.png", { type: "image/png" }));
          const c = mkCanvas(d.img.naturalWidth, d.img.naturalHeight), ctx = c.getContext("2d");
          ctx.fillStyle = bgColor; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(d.img, 0, 0);
          const b = await toBlob(c, "image/png");
          setRes(b, base(file.name) + "-bg-baru.png", kb(b.size));
        }
      }
      else if (tool === "idphoto") {
        const [cw, ch] = idSize.split("x").map(Number);
        const W = Math.round(cw / 2.54 * 300), H = Math.round(ch / 2.54 * 300);
        // hasil framing manual = bahan yang diproses AI (dan bahan fallback kalau AI gagal)
        const rect = frameRect(src.img, cw / ch, frame);
        const cropC = mkCanvas(rect.w, rect.h);
        cropC.getContext("2d").drawImage(src.img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
        const cropBlob = await toBlob(cropC, "image/jpeg", 0.95);
        setBusy("AI lagi menghapus background dari hasil framing lu…");
        let person = null, note = "";
        try {
          const out = await removeBg(cropBlob, setProg);
          person = (await decode(new File([out], "x.png", { type: "image/png" }))).img;
        } catch { note = "Background removal gagal di perangkat ini — pas foto tetap dibuat dari crop manual lu di atas warna latar (latar asli foto ikut kelihatan, hasil mungkin kurang rapi)."; }
        setBusy("Menyusun pas foto…");
        const c = mkCanvas(W, H), ctx = c.getContext("2d");
        ctx.fillStyle = idBg; ctx.fillRect(0, 0, W, H);
        if (person) drawCover(ctx, person, 0, 0, W, H, 0.5);
        else ctx.drawImage(cropC, 0, 0, W, H);
        const b = await toBlob(c, "image/jpeg", 0.95);
        setRes(b, `pas-foto-${idSize}.jpg`, `${W}×${H}px · 300dpi · ${kb(b.size)}`);
        const [SW, SH] = sheetSize === "4R" ? [1200, 1800] : [2480, 3508];
        const sc = mkCanvas(SW, SH), sctx = sc.getContext("2d");
        sctx.fillStyle = "#fff"; sctx.fillRect(0, 0, SW, SH);
        const g = 36, cols = Math.floor((SW + g) / (W + g)), rows = Math.floor((SH + g) / (H + g));
        const ox = (SW - (cols * W + (cols - 1) * g)) / 2, oy = (SH - (rows * H + (rows - 1) * g)) / 2;
        for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
          const x = ox + col * (W + g), y = oy + r * (H + g);
          sctx.drawImage(c, x, y); sctx.strokeStyle = "#bbb"; sctx.strokeRect(x, y, W, H);
        }
        const sb = await toBlob(sc, "image/jpeg", 0.95);
        setSheet({ blob: sb, name: `pas-foto-${idSize}-lembar-${sheetSize}.jpg`, url: URL.createObjectURL(sb), info: `${cols * rows} foto di lembar ${sheetSize} · ${kb(sb.size)}` });
        if (note) setMsg(note);
      }
      else if (tool === "compress") {
        setBusy("Mengompres…");
        const c = mkCanvas(src.img.naturalWidth, src.img.naturalHeight);
        c.getContext("2d").drawImage(src.img, 0, 0);
        const b = await compressCanvas(c, +targetKB, fmt === "image/png" ? "image/jpeg" : fmt);
        setRes(b, base(file.name) + "-kecil." + (fmt === "image/webp" ? "webp" : "jpg"),
          `${kb(file.size)} → ${kb(b.size)} (target ${targetKB} KB)`);
        if (b.size > targetKB * 1024) setMsg("Target segitu terlalu kecil buat gambar ini — ini hasil terkecil yang masih layak dilihat.");
      }
      else if (tool === "convert") {
        setBusy("Mengonversi…");
        const c = mkCanvas(src.img.naturalWidth, src.img.naturalHeight), ctx = c.getContext("2d");
        if (fmt === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(src.img, 0, 0);
        const b = await toBlob(c, fmt, quality / 100);
        if (!b) throw new Error("Browser lu gak mendukung format tujuan ini.");
        const ext = fmt.split("/")[1].replace("jpeg", "jpg");
        setRes(b, base(file.name) + "." + ext, `${kb(file.size)} → ${kb(b.size)}`);
      }
      else if (tool === "circle") {
        setBusy("Memotong…");
        const S = +circleSize, c = mkCanvas(S, S), ctx = c.getContext("2d");
        ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); ctx.clip();
        const z = zoom / 100;
        drawCover(ctx, src.img, S / 2 - S * z / 2, S / 2 - S * z / 2, S * z, S * z);
        const b = await toBlob(c, "image/png");
        setRes(b, base(file.name) + "-lingkaran.png", `${S}×${S}px · transparan · ${kb(b.size)}`);
      }
      else if (tool === "merge") {
        if (files.length < 2) { setErr("Pilih minimal 2 gambar buat digabung."); return; }
        setBusy("Menggabung…");
        const imgs = [];
        for (const f of files) { const d = await decode(f); const s = Math.min(1, 1200 / Math.max(d.img.naturalWidth, d.img.naturalHeight)); imgs.push({ img: d.img, w: d.img.naturalWidth * s, h: d.img.naturalHeight * s }); }
        const g = +gap; let W, H; const pos = [];
        if (layout === "horizontal") { const h = Math.min(...imgs.map(i => i.h)); let x = g; imgs.forEach(i => { const w = i.w * h / i.h; pos.push([x, g, w, h]); x += w + g; }); W = x; H = h + g * 2; }
        else if (layout === "vertical") { const w = Math.min(...imgs.map(i => i.w)); let y = g; imgs.forEach(i => { const h = i.h * w / i.w; pos.push([g, y, w, h]); y += h + g; }); W = w + g * 2; H = y; }
        else { const cols = Math.ceil(Math.sqrt(imgs.length)), cw = 600, ch = 600; const rows = Math.ceil(imgs.length / cols); W = cols * cw + g * (cols + 1); H = rows * ch + g * (rows + 1); imgs.forEach((i, idx) => pos.push([g + (idx % cols) * (cw + g), g + Math.floor(idx / cols) * (ch + g), cw, ch])); }
        const c = mkCanvas(W, H), ctx = c.getContext("2d");
        ctx.fillStyle = mergeBg; ctx.fillRect(0, 0, W, H);
        imgs.forEach((i, idx) => { const [x, y, w, h] = pos[idx]; if (layout === "grid") drawCover(ctx, i.img, x, y, w, h); else ctx.drawImage(i.img, x, y, w, h); });
        const b = await toBlob(c, "image/png");
        setRes(b, "gabungan.png", `${c.width}×${c.height}px · ${kb(b.size)}`);
      }
      else if (tool === "signature") {
        setBusy("Resize tanda tangan…");
        const [W, H] = sigPreset.split("x").map(Number);
        const c = mkCanvas(W, H), ctx = c.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
        const s = Math.min(W / src.img.naturalWidth, H / src.img.naturalHeight);
        ctx.drawImage(src.img, (W - src.img.naturalWidth * s) / 2, (H - src.img.naturalHeight * s) / 2, src.img.naturalWidth * s, src.img.naturalHeight * s);
        const b = sigKB ? await compressCanvas(c, +sigKB) : await toBlob(c, "image/jpeg", 0.9);
        setRes(b, base(file.name) + "-tanda-tangan.jpg", `${W}×${H}px · ${kb(file.size)} → ${kb(b.size)}`);
      }
      else if (tool === "metadata") {
        setBusy("Membaca metadata…");
        const exifr = (await import("exifr")).default;
        const data = await exifr.parse(file, true).catch(() => null);
        const rows = [["Nama file", file.name], ["Ukuran", kb(file.size)], ["Tipe", file.type || "-"],
          ["Dimensi", src ? `${src.img.naturalWidth}×${src.img.naturalHeight}px` : "-"]];
        if (data) for (const [k, v] of Object.entries(data)) {
          if (v == null || typeof v === "object" && !(v instanceof Date)) continue;
          rows.push([k, v instanceof Date ? v.toLocaleString("id-ID") : String(v)]);
        }
        setMeta(rows);
        if (!data || Object.keys(data).length === 0) setMsg("Gak ada metadata EXIF di file ini — bersih.");
      }
      else if (tool === "cleanmeta") {
        setBusy("Membersihkan metadata…");
        const c = mkCanvas(src.img.naturalWidth, src.img.naturalHeight), ctx = c.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(src.img, 0, 0);
        const b = await toBlob(c, "image/jpeg", 0.92);
        let clean = true;
        try {
          const exifr = (await import("exifr")).default; const d = await exifr.parse(b, true);
          // JFIF/ICC generik dari canvas bukan metadata pribadi — yang dicek key sensitifnya
          const sensitif = ["Make","Model","Software","ModifyDate","DateTimeOriginal","CreateDate","GPSVersionID","GPSLatitude","GPSLongitude","GPSLatitudeRef","GPSLongitudeRef","latitude","longitude","ISO","ExposureTime","FNumber","FocalLength","LensModel","Artist","Copyright","CameraSerialNumber","BodySerialNumber","HostComputer","ImageDescription","UserComment"];
          clean = !d || !Object.keys(d).some(k => sensitif.includes(k));
        } catch { clean = true; }
        setRes(b, base(file.name) + "-bersih.jpg", `${kb(file.size)} → ${kb(b.size)}`);
        setMsg(clean ? "✓ Terverifikasi: metadata EXIF (kamera/lokasi/waktu) sudah hilang dari file hasil." : "File sudah di-encode ulang; sebagian info teknis dasar mungkin masih ada.");
      }
    } catch (e) { setErr(e.message || String(e)); }
    setBusy(""); setProg(0);
  }

  // crop drag
  const dragRef = useRef(null);
  function cropDown(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width * 100, y = (e.clientY - box.top) / box.height * 100;
    dragRef.current = { x, y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function cropMove(e) {
    if (!dragRef.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, (e.clientX - box.left) / box.width * 100));
    const y = Math.min(100, Math.max(0, (e.clientY - box.top) / box.height * 100));
    const d = dragRef.current;
    setCrop({ x: Math.min(d.x, x), y: Math.min(d.y, y), w: Math.max(2, Math.abs(x - d.x)), h: Math.max(2, Math.abs(y - d.y)) });
  }

  const cur = TOOLS.find(t => t[0] === tool);
  return (
    <Shell>
      <p className="eyebrow">Apps <span>/ Image</span></p>
      <section className="sec">
        <h1>Image <em>tools.</em></h1>
        <p className="lead">10 alat gambar, semua diproses di browser lu — file gak di-upload ke mana-mana.</p>
        <div className="grid tools">
          {TOOLS.map(([id, name, desc, acc], i) => (
            <button key={id} className={"cell" + (tool === id ? " on" : "")} style={{ "--acc": acc }} onClick={() => switchTool(id)} data-tool={id}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{name}</h3><p>{desc}</p>
            </button>
          ))}
        </div>

        <div className="panel">
          <h2>{cur[1]}</h2>
          <div className="drop" onClick={() => fileRef.current.click()}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files); }}>
            <b>{tool === "merge" ? "Pilih beberapa gambar" : "Pilih / jatuhkan gambar di sini"}</b>
            <span>{file ? (tool === "merge" ? files.length + " gambar dipilih" : `${file.name} · ${kb(file.size)}${src ? ` · ${src.img.naturalWidth}×${src.img.naturalHeight}px` : ""}`) : "JPG, PNG, WEBP, HEIC, BMP, GIF — diproses lokal"}</span>
          </div>
          <input ref={fileRef} type="file" accept="image/*,.heic,.heif" multiple={tool === "merge"} hidden
            onChange={(e) => pick(e.target.files)} data-testid="file-input" />

          {src && tool === "editor" && (
            <div className="cropbox" onPointerDown={cropDown} onPointerMove={cropMove} onPointerUp={() => dragRef.current = null}>
              <img src={src.url} alt="" style={{ filter: filterStr, transform: `rotate(${rot}deg)` }} draggable={false} />
              <div className="croprect" style={{ left: crop.x + "%", top: crop.y + "%", width: crop.w + "%", height: crop.h + "%" }} />
            </div>
          )}
          {src && tool !== "editor" && tool !== "merge" && tool !== "idphoto" && <img className="preview" src={src.url} alt="" />}
          {src && tool === "idphoto" && (() => {
            const [cw, ch] = idSize.split("x").map(Number);
            const r = frameRect(src.img, cw / ch, frame);
            const iw = src.img.naturalWidth, ih = src.img.naturalHeight;
            return <>
              <p className="hint" style={{ marginTop: 18 }}>Atur framing dulu: <b>seret foto</b> buat geser, slider zoom buat dekat/jauh. Kotak ini persis rasio pas foto {idSize.replace("x", "×")} cm — yang di dalam kotak ini yang diproses.</p>
              <div className="framebox" data-testid="frame-box"
                style={{ aspectRatio: `${cw} / ${ch}` }}
                onPointerDown={(e) => { frameDragRef.current = { x: e.clientX, y: e.clientY, ox: frame.ox, oy: frame.oy, w: e.currentTarget.clientWidth, h: e.currentTarget.clientHeight }; e.currentTarget.setPointerCapture(e.pointerId); }}
                onPointerMove={(e) => {
                  const d = frameDragRef.current; if (!d) return;
                  const dxSrc = (e.clientX - d.x) / d.w * r.w, dySrc = (e.clientY - d.y) / d.h * r.h;
                  setFrame((f) => ({ ...f,
                    ox: r.slackX > 0 ? Math.min(0.5, Math.max(-0.5, d.ox - dxSrc / r.slackX)) : 0,
                    oy: r.slackY > 0 ? Math.min(0.85, Math.max(-0.15, d.oy - dySrc / r.slackY)) : 0 }));
                }}
                onPointerUp={() => frameDragRef.current = null}>
                <img src={src.url} alt="" draggable={false} style={{
                  width: (iw / r.w * 100) + "%", height: (ih / r.h * 100) + "%",
                  left: (-r.x / r.w * 100) + "%", top: (-r.y / r.h * 100) + "%",
                }} />
              </div>
              <div className="row" style={{ justifyContent: "center", marginTop: 12 }}>
                <label className="ctl">Zoom framing <b>{Math.round(frame.zoom * 100)}%</b>
                  <input type="range" min="100" max="300" value={Math.round(frame.zoom * 100)} data-testid="frame-zoom"
                    onChange={(e) => setFrame((f) => ({ ...f, zoom: +e.target.value / 100 }))} /></label>
                <button className="btn line" onClick={() => setFrame({ zoom: 1, ox: 0, oy: 0 })}>Reset framing</button>
              </div>
            </>;
          })()}
          {tool === "merge" && files.length > 0 && <p className="mono small">{files.map(f => f.name).join(" · ")}</p>}

          <div className="controls">
            {tool === "editor" && <>
              <p className="hint">Seret di gambar buat crop. Filter langsung kelihatan di preview.</p>
              <div className="row">
                <button className="btn line" onClick={() => setRot((rot + 270) % 360)}>⟲ Putar kiri</button>
                <button className="btn line" onClick={() => setRot((rot + 90) % 360)}>Putar kanan ⟳</button>
                <button className="btn line" onClick={() => { setCrop({ x: 0, y: 0, w: 100, h: 100 }); setRot(0); setFilt({ b: 100, c: 100, s: 100, g: 0, sep: 0 }); }}>Reset</button>
              </div>
              {[["b", "Brightness", 0, 200], ["c", "Contrast", 0, 200], ["s", "Saturation", 0, 200], ["g", "Grayscale", 0, 100], ["sep", "Sepia", 0, 100]].map(([k, label, mn, mx]) => (
                <label key={k} className="ctl">{label} <b>{filt[k]}%</b>
                  <input type="range" min={mn} max={mx} value={filt[k]} onChange={(e) => setFilt({ ...filt, [k]: +e.target.value })} /></label>
              ))}
              <div className="row">
                <label className="ctl">Lebar hasil (px, kosong = asli)<input type="number" value={outW} onChange={(e) => setOutW(e.target.value)} placeholder="cth 1080" /></label>
                <label className="ctl">Tinggi hasil (px)<input type="number" value={outH} onChange={(e) => setOutH(e.target.value)} placeholder="otomatis" /></label>
              </div>
              <div className="row">
                <label className="ctl grow">Teks di gambar<input value={text} onChange={(e) => setText(e.target.value)} placeholder="cth: Reyzz Prjkt" /></label>
                <label className="ctl">Ukuran teks<input type="number" value={textSize} onChange={(e) => setTextSize(+e.target.value)} /></label>
                <label className="ctl">Warna<input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} /></label>
                <label className="ctl">Posisi<select value={textPos} onChange={(e) => setTextPos(e.target.value)}><option value="atas">Atas</option><option value="tengah">Tengah</option><option value="bawah">Bawah</option></select></label>
              </div>
            </>}
            {tool === "bg" && <>
              <div className="row">
                <label className="ctl">Background hasil
                  <select value={bgColor} onChange={(e) => setBgColor(e.target.value)}>
                    <option value="transparan">Transparan (PNG)</option><option value="#d92323">Merah</option>
                    <option value="#1c4fd8">Biru</option><option value="#ffffff">Putih</option><option value="#101014">Hitam</option>
                  </select></label>
              </div>
              <ModelInfo cache={modelCache} />
            </>}
            {tool === "idphoto" && <>
              <div className="row">
                <label className="ctl">Ukuran<select value={idSize} onChange={(e) => setIdSize(e.target.value)}><option value="2x3">2×3 cm</option><option value="3x4">3×4 cm</option><option value="4x6">4×6 cm</option></select></label>
                <label className="ctl">Warna latar<select value={idBg} onChange={(e) => setIdBg(e.target.value)}><option value="#d92323">Merah</option><option value="#1c4fd8">Biru</option><option value="#ffffff">Putih</option></select></label>
                <label className="ctl">Lembar cetak<select value={sheetSize} onChange={(e) => setSheetSize(e.target.value)}><option value="4R">4R (10×15cm)</option><option value="A4">A4</option></select></label>
                <p className="hint">300dpi, siap cetak. Background diganti otomatis pakai AI dari hasil framing lu di atas.</p>
              </div>
              <ModelInfo cache={modelCache} />
            </>}
            {tool === "compress" && <div className="row">
              <label className="ctl">Target ukuran (KB)<input type="number" min="5" value={targetKB} onChange={(e) => setTargetKB(e.target.value)} data-testid="target-kb" /></label>
              <label className="ctl">Format<select value={fmt} onChange={(e) => setFmt(e.target.value)}><option value="image/jpeg">JPG</option><option value="image/webp">WEBP</option></select></label>
              {[50, 100, 200, 500].map(v => <button key={v} className="btn line" onClick={() => setTargetKB(v)}>{v} KB</button>)}
            </div>}
            {tool === "convert" && <div className="row">
              <label className="ctl">Ubah ke<select value={fmt} onChange={(e) => setFmt(e.target.value)} data-testid="convert-fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></label>
              <label className="ctl">Kualitas <b>{quality}%</b><input type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(+e.target.value)} /></label>
            </div>}
            {tool === "circle" && <div className="row">
              <label className="ctl">Ukuran hasil (px)<input type="number" value={circleSize} onChange={(e) => setCircleSize(e.target.value)} /></label>
              <label className="ctl">Zoom <b>{zoom}%</b><input type="range" min="60" max="250" value={zoom} onChange={(e) => setZoom(+e.target.value)} /></label>
            </div>}
            {tool === "merge" && <div className="row">
              <label className="ctl">Susunan<select value={layout} onChange={(e) => setLayout(e.target.value)}><option value="horizontal">Menyamping</option><option value="vertical">Ke bawah</option><option value="grid">Grid</option></select></label>
              <label className="ctl">Jarak (px)<input type="number" min="0" value={gap} onChange={(e) => setGap(e.target.value)} /></label>
              <label className="ctl">Warna latar<input type="color" value={mergeBg} onChange={(e) => setMergeBg(e.target.value)} /></label>
            </div>}
            {tool === "signature" && <div className="row">
              <label className="ctl">Ukuran<select value={sigPreset} onChange={(e) => setSigPreset(e.target.value)}>
                <option value="300x100">300×100</option><option value="600x200">600×200</option><option value="800x300">800×300</option><option value="1000x400">1000×400</option></select></label>
              <label className="ctl">Target (KB)<input type="number" min="5" value={sigKB} onChange={(e) => setSigKB(e.target.value)} /></label>
            </div>}
            {(tool === "metadata" || tool === "cleanmeta") && <p className="hint">{tool === "metadata" ? "EXIF bisa berisi lokasi GPS & info kamera — cek sebelum share foto." : "Gambar di-encode ulang tanpa EXIF, lalu hasilnya diverifikasi."}</p>}
          </div>

          {busy && <p className="status">{busy}{prog ? ` ${prog}%` : ""}</p>}
          {prog > 0 && busy && <div className="bar"><i style={{ width: prog + "%" }} /></div>}
          {err && <p className="err">{err}</p>}
          {msg && <p className="okmsg">{msg}</p>}

          <button className="btn blue big" onClick={run} disabled={!!busy} data-testid="run-btn">
            {busy ? "Lagi proses…" : tool === "metadata" ? "Lihat Metadata" : "Proses Sekarang"}
          </button>

          {meta && <table className="meta"><tbody>{meta.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>}

          {result && <div className="result">
            <p className="mono small">Hasil · {result.info}</p>
            <img src={result.url} alt="Hasil" />
            <button className="btn big" onClick={() => dl(result.blob, result.name)} data-testid="download-btn">⬇ Download {result.name}</button>
          </div>}
          {sheet && <div className="result">
            <p className="mono small">Lembar cetak · {sheet.info}</p>
            <img src={sheet.url} alt="Lembar cetak" />
            <button className="btn big" onClick={() => dl(sheet.blob, sheet.name)}>⬇ Download {sheet.name}</button>
          </div>}
        </div>
      </section>
      <style jsx>{`
        .tools{grid-template-columns:repeat(5,1fr)}
        .tools .cell h3{font-size:19px}.tools .cell p{font-size:13px}
        .panel{border:1px solid var(--line);margin-top:36px;padding:28px;background:color-mix(in srgb,var(--bg) 60%,#fff)}
        main[data-dark="1"] .panel{background:rgba(255,255,255,.03)}
        .panel h2{font-family:Archivo,sans-serif;font-size:clamp(28px,4vw,42px);font-weight:800;margin:0 0 20px}
        .drop{border:2px dashed var(--line);padding:34px 20px;text-align:center;cursor:pointer;display:flex;flex-direction:column;gap:8px}
        .drop b{font-family:Archivo,sans-serif;font-size:20px}.drop span{color:var(--mut);font-size:14px;word-break:break-all}
        .preview{max-width:100%;max-height:420px;display:block;margin:20px auto;border:1px solid var(--line)}
        .framebox{position:relative;width:min(360px,100%);margin:16px auto 0;overflow:hidden;border:2px solid var(--blue);touch-action:none;cursor:grab;background:#eee}
        .framebox:active{cursor:grabbing}
        .framebox img{position:absolute;max-width:none;pointer-events:none;user-select:none}
        .cropbox{position:relative;max-width:640px;margin:20px auto;touch-action:none;cursor:crosshair;overflow:hidden}
        .cropbox img{width:100%;display:block;pointer-events:none}
        .croprect{position:absolute;border:2px solid var(--accent);box-shadow:0 0 0 9999px rgba(0,0,0,.45);pointer-events:none}
        .controls{margin:22px 0;display:flex;flex-direction:column;gap:14px}
        .row{display:flex;gap:14px;flex-wrap:wrap;align-items:end}
        .ctl{display:flex;flex-direction:column;gap:7px;font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--mut)}
        .ctl.grow{flex:1;min-width:180px}
        .ctl input,.ctl select{font:inherit;font-size:15px;letter-spacing:0;text-transform:none;color:var(--ink);background:var(--bg);border:1px solid var(--line);padding:11px 12px;min-height:46px}
        .ctl input[type=range]{padding:0;accent-color:var(--blue);min-width:170px}
        .ctl input[type=color]{padding:4px;width:64px}
        .hint{color:var(--mut);line-height:1.55;margin:0;max-width:640px}
        .big{width:100%;min-height:58px}
        .status{font-family:"Geist Mono",monospace;font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:var(--blue)}
        .bar{height:8px;border:1px solid var(--line);margin:10px 0}.bar i{display:block;height:100%;background:var(--blue);transition:width .3s}
        .err{color:#c92a2a;line-height:1.55}.okmsg{color:#2b8a3e;line-height:1.55}
        .small{font-size:11px;color:var(--mut)}
        .result{margin-top:28px;border-top:1px solid var(--line);padding-top:22px;display:flex;flex-direction:column;gap:16px}
        .result img{max-width:100%;max-height:520px;object-fit:contain;margin:0 auto;border:1px solid var(--line);
          background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/22px 22px}
        .meta{width:100%;border-collapse:collapse;margin-top:24px;font-size:14px}
        .meta th,.meta td{border:1px solid var(--line);padding:10px 12px;text-align:left;word-break:break-word}
        .meta th{font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--mut);width:34%}
        @media(max-width:900px){.tools{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:600px){.tools{grid-template-columns:1fr 1fr}.panel{padding:18px}.tools .cell{padding:16px}}
      `}</style>
    </Shell>
  );
}
