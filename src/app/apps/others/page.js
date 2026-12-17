"use client";
import { useEffect, useRef, useState } from "react";
import Shell from "../shell";

const TOOLS = [
  ["barcode", "Barcode Generator", "CODE128, EAN13, CODE39, UPC — download PNG / SVG.", "#7048e8"],
  ["password", "Password Generator", "Password acak beneran pakai crypto browser, gak disimpan.", "#d6336c"],
  ["color", "Color Extractor", "Ambil palet warna dominan dari gambar, klik buat copy hex.", "#f08c00"],
];

const kb = (b) => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(2) + " MB";
function dl(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch {
    const ta = document.createElement("textarea");
    ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove(); return ok;
  }
}
const toBlob = (c, type = "image/png", q) => new Promise((r) => c.toBlob(r, type, q));
function mkCanvas(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

const BARCODE_HINT = {
  CODE128: "Bebas: huruf, angka, simbol — paling umum buat label.",
  EAN13: "12 digit angka (digit ke-13 checksum dihitung otomatis) atau 13 digit lengkap.",
  CODE39: "Huruf besar, angka, dan - . $ / + % spasi.",
  UPC: "11 digit angka (digit ke-12 checksum otomatis) atau 12 digit lengkap.",
};

const PW_SETS = [
  ["upper", "Huruf besar (A–Z)", "ABCDEFGHJKLMNPQRSTUVWXYZ"],
  ["lower", "Huruf kecil (a–z)", "abcdefghijkmnpqrstuvwxyz"],
  ["digit", "Angka (0–9)", "23456789"],
  ["symbol", "Simbol (!@#$…)", "!@#$%^&*()-_=+[]{}<>?"],
];
function randInt(max) { // tanpa bias modulo
  const limit = Math.floor(4294967296 / max) * max;
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % max;
}
function genPassword(len, sets) {
  const pool = sets.map((s) => s[2]).join("");
  const chars = sets.map((s) => s[2][randInt(s[2].length)]); // jaminan tiap jenis kepakai
  while (chars.length < len) chars.push(pool[randInt(pool.length)]);
  for (let i = chars.length - 1; i > 0; i--) { const j = randInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return chars.join("");
}

function extractPalette(img, count) {
  const S = 160;
  const scale = Math.min(1, S / Math.max(img.naturalWidth, img.naturalHeight));
  const c = mkCanvas(img.naturalWidth * scale, img.naturalHeight * scale);
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const buckets = new Map();
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 128) continue;
    total++;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4); // quantize 4 bit/kanal
    const cur = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    cur.r += r; cur.g += g; cur.b += b; cur.n++;
    buckets.set(key, cur);
  }
  const sorted = [...buckets.values()]
    .map((v) => ({ r: Math.round(v.r / v.n), g: Math.round(v.g / v.n), b: Math.round(v.b / v.n), n: v.n }))
    .sort((a, b) => b.n - a.n);
  // buang warna yang terlalu mirip sama yang udah kepilih, sisanya buat cadangan
  const picked = [], rest = [];
  for (const col of sorted) {
    const tooClose = picked.some((p) => Math.hypot(p.r - col.r, p.g - col.g, p.b - col.b) < 42);
    (tooClose ? rest : picked).push(col);
    if (picked.length >= count) break;
  }
  while (picked.length < count && rest.length) picked.push(rest.shift());
  return picked.slice(0, count).map((col) => ({
    ...col,
    hex: "#" + [col.r, col.g, col.b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase(),
    pct: total ? Math.round((col.n / total) * 1000) / 10 : 0,
  }));
}

export default function OthersTools() {
  const [tool, setTool] = useState("barcode");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const fileRef = useRef(null);
  // barcode
  const [bcText, setBcText] = useState("REYZZ-PRKT-2026");
  const [bcFormat, setBcFormat] = useState("CODE128");
  const [bcWidth, setBcWidth] = useState(2);
  const [bcHeight, setBcHeight] = useState(90);
  const [bcShow, setBcShow] = useState(true);
  const [bcValid, setBcValid] = useState(true);
  const svgRef = useRef(null);
  // password
  const [pwLen, setPwLen] = useState(16);
  const [pwOn, setPwOn] = useState({ upper: true, lower: true, digit: true, symbol: true });
  const [pwCount, setPwCount] = useState(5);
  const [passwords, setPasswords] = useState([]);
  const [copied, setCopied] = useState("");
  // color
  const [imgFile, setImgFile] = useState(null);
  const [imgUrl, setImgUrl] = useState("");
  const imgRef = useRef(null);
  const [colorCount, setColorCount] = useState(6);
  const [palette, setPalette] = useState([]);

  function switchTool(id) { setTool(id); setErr(""); setMsg(""); setCopied(""); }

  // --- barcode render ---
  useEffect(() => {
    if (tool !== "barcode" || !svgRef.current) return;
    let dead = false;
    (async () => {
      try {
        const JsBarcode = (await import("jsbarcode")).default;
        if (dead || !svgRef.current) return;
        if (!bcText.trim()) { setBcValid(false); svgRef.current.innerHTML = ""; return; }
        let ok = true;
        JsBarcode(svgRef.current, bcText.trim(), {
          format: bcFormat, width: bcWidth, height: bcHeight,
          displayValue: bcShow, fontSize: 16, margin: 12,
          background: "#ffffff", lineColor: "#101014",
          valid: (v) => { ok = v; },
        });
        setBcValid(ok);
        if (!ok) svgRef.current.innerHTML = "";
      } catch { if (!dead) setBcValid(false); }
    })();
    return () => { dead = true; };
  }, [tool, bcText, bcFormat, bcWidth, bcHeight, bcShow]);

  function barcodeSvgString() {
    if (!svgRef.current) return "";
    const clone = svgRef.current.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    return new XMLSerializer().serializeToString(clone);
  }
  async function downloadBarcodePng() {
    setErr("");
    try {
      const svg = barcodeSvgString();
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const scale = 3;
      const c = mkCanvas(img.naturalWidth * scale, img.naturalHeight * scale);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const b = await toBlob(c, "image/png");
      dl(b, `barcode-${bcFormat.toLowerCase()}.png`);
    } catch { setErr("Gagal bikin PNG barcode-nya. Coba download SVG-nya aja."); }
  }

  // --- password ---
  const activeSets = PW_SETS.filter(([k]) => pwOn[k]);
  const poolSize = activeSets.reduce((s, set) => s + set[2].length, 0);
  const entropy = poolSize ? Math.round(pwLen * Math.log2(poolSize)) : 0;
  const strength = entropy < 40 ? ["Lemah", "#c92a2a", 25] : entropy < 60 ? ["Sedang", "#f08c00", 50] : entropy < 90 ? ["Kuat", "#2b8a3e", 78] : ["Sangat kuat", "#0ca678", 100];

  function regenerate() {
    if (!activeSets.length) { setPasswords([]); return; }
    const n = Math.min(50, Math.max(1, +pwCount || 1));
    setPasswords(Array.from({ length: n }, () => genPassword(Math.max(pwLen, activeSets.length), activeSets)));
    setCopied("");
  }
  useEffect(() => { if (tool === "password") regenerate(); }, [tool, pwLen, pwOn, pwCount]); // eslint-disable-line react-hooks/exhaustive-deps

  async function copyPw(pw, key) {
    if (await copyText(pw)) { setCopied(key); setTimeout(() => setCopied(""), 1600); }
    else setErr("Copy gagal di browser ini — tahan lama teksnya buat copy manual ya.");
  }

  // --- color ---
  const [colorBusy, setColorBusy] = useState("");
  async function pickImage(list) {
    const f = [...list][0]; if (!f) return;
    setErr(""); setMsg(""); setPalette([]);
    try {
      let blob = f;
      if (/heic|heif/i.test(f.type) || /\.hei[cf]$/i.test(f.name)) {
        setColorBusy("Foto HEIC terdeteksi — lagi di-decode dulu di browser lu (bisa beberapa detik)…");
        const heic2any = (await import("heic2any")).default;
        const out = await heic2any({ blob: f, toType: "image/jpeg", quality: 0.92 });
        blob = Array.isArray(out) ? out[0] : out;
        setMsg("Foto HEIC berhasil di-decode ✓ Warnanya diambil dari hasil decode itu.");
      }
      const url = URL.createObjectURL(blob);
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      imgRef.current = img; setImgFile(f); setImgUrl(url);
      setPalette(extractPalette(img, colorCount));
    } catch {
      setErr("Gambar gak bisa dibaca. Format ini mungkin belum didukung browser lu, atau file HEIC-nya varian yang gak bisa di-decode di sini — coba convert dulu ke JPG lewat Image tools.");
      setImgFile(null); setImgUrl("");
    }
    setColorBusy("");
  }
  useEffect(() => {
    if (tool === "color" && imgRef.current) setPalette(extractPalette(imgRef.current, colorCount));
  }, [tool, colorCount]);

  async function downloadPalette() {
    if (!palette.length) return;
    const W = 1200, stripH = 150, c = mkCanvas(W, stripH * palette.length);
    const ctx = c.getContext("2d");
    palette.forEach((col, i) => {
      ctx.fillStyle = col.hex; ctx.fillRect(0, i * stripH, W, stripH);
      const lum = (0.299 * col.r + 0.587 * col.g + 0.114 * col.b) / 255;
      ctx.fillStyle = lum > 0.6 ? "#101014" : "#ffffff";
      ctx.font = "700 44px Archivo, sans-serif";
      ctx.fillText(col.hex, 40, i * stripH + 68);
      ctx.font = "28px Archivo, sans-serif";
      ctx.fillText(`rgb(${col.r}, ${col.g}, ${col.b}) · ${col.pct}%`, 40, i * stripH + 112);
    });
    const b = await toBlob(c, "image/png");
    dl(b, "palet-warna.png");
  }

  const cur = TOOLS.find((t) => t[0] === tool);
  return (
    <Shell>
      <p className="eyebrow">Apps <span>/ Others</span></p>
      <section className="sec">
        <h1>Others <em>tools.</em></h1>
        <p className="lead">Alat-alat kecil yang sering kepakai — semua jalan di browser lu, gak ada yang di-upload atau disimpan.</p>
        <div className="grid tools">
          {TOOLS.map(([id, name, desc, acc], i) => (
            <button key={id} className={"cell" + (tool === id ? " on" : "")} style={{ "--acc": acc }} onClick={() => switchTool(id)} data-tool={id}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{name}</h3><p>{desc}</p>
            </button>
          ))}
        </div>

        <div className="panel">
          <h2>{cur[1]}</h2>

          {tool === "barcode" && <>
            <div className="controls">
              <div className="row">
                <label className="ctl grow">Isi barcode<input value={bcText} onChange={(e) => setBcText(e.target.value)} placeholder="cth: 899123456789" data-testid="barcode-text" /></label>
                <label className="ctl">Format
                  <select value={bcFormat} onChange={(e) => setBcFormat(e.target.value)}>
                    <option value="CODE128">CODE128</option><option value="EAN13">EAN13</option>
                    <option value="CODE39">CODE39</option><option value="UPC">UPC</option>
                  </select></label>
              </div>
              <p className="hint">{BARCODE_HINT[bcFormat]}</p>
              <div className="row">
                <label className="ctl">Lebar garis <b>{bcWidth}</b><input type="range" min="1" max="4" step="0.5" value={bcWidth} onChange={(e) => setBcWidth(+e.target.value)} /></label>
                <label className="ctl">Tinggi <b>{bcHeight}px</b><input type="range" min="40" max="200" step="5" value={bcHeight} onChange={(e) => setBcHeight(+e.target.value)} /></label>
                <label className="check"><input type="checkbox" checked={bcShow} onChange={(e) => setBcShow(e.target.checked)} /> Tampilkan teks di bawah</label>
              </div>
            </div>
            <div className="bcbox">
              <svg ref={svgRef} role="img" aria-label={`Barcode ${bcFormat}: ${bcText}`} style={{ display: bcValid ? "inline-block" : "none" }} />
              {!bcValid && <p className="err" style={{ margin: 0 }}>Isi barcode gak cocok sama format {bcFormat}. {BARCODE_HINT[bcFormat]}</p>}
            </div>
            <div className="row" style={{ marginTop: 18 }}>
              <button className="btn blue grow-btn" onClick={downloadBarcodePng} disabled={!bcValid} data-testid="download-btn">⬇ Download PNG</button>
              <button className="btn grow-btn" disabled={!bcValid}
                onClick={() => dl(new Blob([barcodeSvgString()], { type: "image/svg+xml" }), `barcode-${bcFormat.toLowerCase()}.svg`)}>⬇ Download SVG</button>
            </div>
          </>}

          {tool === "password" && <>
            <div className="controls">
              <div className="row">
                <label className="ctl grow">Panjang <b>{pwLen} karakter</b><input type="range" min="6" max="64" value={pwLen} onChange={(e) => setPwLen(+e.target.value)} /></label>
                <label className="ctl">Jumlah sekaligus<input type="number" min="1" max="50" value={pwCount} onChange={(e) => setPwCount(e.target.value)} /></label>
              </div>
              <div className="row">
                {PW_SETS.map(([k, label]) => (
                  <label key={k} className="check">
                    <input type="checkbox" checked={pwOn[k]} onChange={(e) => setPwOn({ ...pwOn, [k]: e.target.checked })} /> {label}
                  </label>
                ))}
              </div>
              <p className="hint">Huruf/angka yang mirip (O/0, l/1/I) sengaja dibuang biar gak salah baca. Password dibuat pakai crypto.getRandomValues di perangkat lu — gak dikirim ke mana-mana.</p>
            </div>
            {!activeSets.length && <p className="err">Pilih minimal satu jenis karakter dulu ya.</p>}
            {activeSets.length > 0 && <>
              <p className="mono small">Kekuatan: <b style={{ color: strength[1] }}>{strength[0]}</b> · ±{entropy} bit entropi</p>
              <div className="bar"><i style={{ width: strength[2] + "%", background: strength[1] }} /></div>
              <div className="filelist">
                {passwords.map((pw, i) => (
                  <div className="frow" key={i}>
                    <span className="pw">{pw}</span>
                    <button className="btn line small-btn" onClick={() => copyPw(pw, "pw" + i)}>{copied === "pw" + i ? "Tersalin ✓" : "Copy"}</button>
                  </div>
                ))}
              </div>
              <button className="btn blue big" onClick={regenerate} data-testid="run-btn">↻ Buat Lagi</button>
            </>}
          </>}

          {tool === "color" && <>
            <div className="drop" onClick={() => fileRef.current.click()}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pickImage(e.dataTransfer.files); }}>
              <b>Pilih / jatuhkan gambar di sini</b>
              <span>{imgFile ? `${imgFile.name} · ${kb(imgFile.size)}` : "JPG, PNG, WEBP, HEIC iPhone — diproses lokal"}</span>
            </div>
            <input ref={fileRef} type="file" accept="image/*,.heic,.heif" hidden onChange={(e) => { pickImage(e.target.files); e.target.value = ""; }} data-testid="file-input" />
            {colorBusy && <p className="status" data-testid="color-busy">{colorBusy}</p>}
            {imgUrl && <img className="preview" src={imgUrl} alt="" />}
            <div className="controls">
              <div className="row">
                <label className="ctl">Jumlah warna
                  <select value={colorCount} onChange={(e) => setColorCount(+e.target.value)}>
                    {[4, 6, 8, 10, 12].map((n) => <option key={n} value={n}>{n} warna</option>)}
                  </select></label>
                <p className="hint">Klik warna buat copy kode hex-nya. Persen = porsi warna itu di gambar.</p>
              </div>
            </div>
            {palette.length > 0 && <>
              <div className="swatches">
                {palette.map((col) => (
                  <button key={col.hex} className="swatch" onClick={() => copyPw(col.hex, col.hex)} title={`Copy ${col.hex}`}>
                    <span className="chip" style={{ background: col.hex }} />
                    <span className="hex">{copied === col.hex ? "Tersalin ✓" : col.hex}</span>
                    <span className="rgb">rgb({col.r}, {col.g}, {col.b}) · {col.pct}%</span>
                  </button>
                ))}
              </div>
              <button className="btn blue big" onClick={downloadPalette} data-testid="download-btn">⬇ Download Palet PNG</button>
            </>}
          </>}

          {err && <p className="err">{err}</p>}
          {msg && <p className="okmsg">{msg}</p>}
        </div>
      </section>
      <style jsx>{`
        .tools{grid-template-columns:repeat(3,1fr)}
        .tools .cell h3{font-size:19px}.tools .cell p{font-size:13px}
        .panel{border:1px solid var(--line);margin-top:36px;padding:28px;background:color-mix(in srgb,var(--bg) 60%,#fff)}
        main[data-dark="1"] .panel{background:rgba(255,255,255,.03)}
        .panel h2{font-family:Archivo,sans-serif;font-size:clamp(28px,4vw,42px);font-weight:800;margin:0 0 20px}
        .drop{border:2px dashed var(--line);padding:34px 20px;text-align:center;cursor:pointer;display:flex;flex-direction:column;gap:8px}
        .drop b{font-family:Archivo,sans-serif;font-size:20px}.drop span{color:var(--mut);font-size:14px;word-break:break-all}
        .preview{max-width:100%;max-height:360px;display:block;margin:20px auto;border:1px solid var(--line)}
        .controls{margin:0 0 22px;display:flex;flex-direction:column;gap:14px}
        .row{display:flex;gap:14px;flex-wrap:wrap;align-items:end}
        .ctl{display:flex;flex-direction:column;gap:7px;font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--mut)}
        .ctl.grow{flex:1;min-width:180px}
        .ctl input,.ctl select{font:inherit;font-size:15px;letter-spacing:0;text-transform:none;color:var(--ink);background:var(--bg);border:1px solid var(--line);padding:11px 12px;min-height:46px}
        .ctl input[type=range]{padding:0;accent-color:var(--blue);min-width:170px}
        .check{display:flex;align-items:center;gap:9px;min-height:46px;font-size:15px;cursor:pointer}
        .check input{width:20px;height:20px;accent-color:var(--blue);flex:none}
        .hint{color:var(--mut);line-height:1.55;margin:0;max-width:640px}
        .big{width:100%;min-height:58px;margin-top:18px}
        .grow-btn{flex:1;min-width:170px;min-height:56px}
        .bar{height:8px;border:1px solid var(--line);margin:10px 0 18px}.bar i{display:block;height:100%;transition:width .3s}
        .err{color:#c92a2a;line-height:1.55}.okmsg{color:#2b8a3e;line-height:1.55}
        .status{font-family:"Geist Mono",monospace;font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:var(--blue);margin-top:18px;line-height:1.6}
        .small{font-size:11px;color:var(--mut)}
        .bcbox{border:1px solid var(--line);background:#fff;padding:22px;text-align:center;overflow-x:auto}
        .bcbox svg{max-width:100%;height:auto}
        .filelist{border:1px solid var(--line)}
        .frow{display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid var(--line)}
        .frow:last-child{border-bottom:none}
        .pw{flex:1;min-width:0;word-break:break-all;font-family:"Geist Mono",monospace;font-size:15px}
        .small-btn{min-height:40px;padding:0 16px;flex:none}
        .swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
        .swatch{border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer;padding:0;text-align:left;font:inherit;display:flex;flex-direction:column}
        .swatch .chip{height:84px;display:block}
        .swatch .hex{font-family:"Geist Mono",monospace;font-size:14px;font-weight:700;padding:10px 12px 2px}
        .swatch .rgb{font-size:12px;color:var(--mut);padding:0 12px 12px}
        @media(max-width:600px){.tools{grid-template-columns:1fr}.panel{padding:18px}.tools .cell{padding:16px}}
      `}</style>
    </Shell>
  );
}
