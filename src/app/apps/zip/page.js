"use client";
import { useRef, useState } from "react";
import Shell from "../shell";

const TOOLS = [
  ["maker", "ZIP Maker", "Gabung banyak file jadi satu arsip .zip.", "#0ca678"],
  ["extractor", "ZIP Extractor", "Buka isi .zip, download file-nya satu-satu atau semua.", "#1659c4"],
];

const kb = (b) => b == null ? "-" : b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(2) + " MB";
function dl(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const baseName = (p) => p.split("/").filter(Boolean).pop() || p;

export default function ZipTools() {
  const [tool, setTool] = useState("maker");
  const [busy, setBusy] = useState("");
  const [prog, setProg] = useState(0);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const fileRef = useRef(null);
  // maker
  const [files, setFiles] = useState([]);
  const [level, setLevel] = useState("6");
  const [arcName, setArcName] = useState("arsip");
  const [result, setResult] = useState(null); // {blob,name,info}
  // extractor
  const [zipName, setZipName] = useState("");
  const [entries, setEntries] = useState([]); // {path,name,size,dir,encrypted}
  const [zipPassword, setZipPassword] = useState("");
  const [needPassword, setNeedPassword] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const zipRef = useRef(null); // {reader, raw: Map path->entry zip.js}

  function switchTool(id) { setTool(id); setErr(""); setMsg(""); }

  function addFiles(list) {
    const arr = [...list]; if (!arr.length) return;
    setErr(""); setResult(null);
    setFiles((prev) => [...prev, ...arr]);
  }
  function removeFile(i) { setFiles((prev) => prev.filter((_, j) => j !== i)); setResult(null); }

  async function makeZip() {
    if (!files.length) { setErr("Pilih file dulu ya, minimal satu."); return; }
    setErr(""); setMsg(""); setResult(null); setProg(0);
    setBusy("Membuat arsip…");
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      const used = new Set();
      for (const f of files) {
        let name = f.name, n = 2;
        while (used.has(name)) {
          const dot = f.name.lastIndexOf(".");
          name = dot > 0 ? `${f.name.slice(0, dot)} (${n})${f.name.slice(dot)}` : `${f.name} (${n})`;
          n++;
        }
        used.add(name);
        zip.file(name, f);
      }
      const lvl = +level;
      const blob = await zip.generateAsync(
        lvl === 0 ? { type: "blob", compression: "STORE" } : { type: "blob", compression: "DEFLATE", compressionOptions: { level: lvl } },
        (meta) => setProg(Math.round(meta.percent))
      );
      const total = files.reduce((s, f) => s + f.size, 0);
      const name = (arcName.trim() || "arsip").replace(/\.zip$/i, "") + ".zip";
      setResult({ blob, name, info: `${files.length} file · ${kb(total)} → ${kb(blob.size)}` });
      setMsg("Arsip jadi. Tinggal download.");
    } catch (e) {
      setErr("Gagal membuat arsip. File-nya mungkin kegedean buat memori browser ini. (" + (e.message || e) + ")");
    }
    setBusy(""); setProg(0);
  }

  async function extractEntry(entry) {
    const { BlobWriter } = await import("@zip.js/zip.js");
    const raw = zipRef.current.raw.get(entry.path);
    return raw.getData(new BlobWriter(), entry.encrypted ? { password: zipPassword } : {});
  }
  function zipErrText(e, entry) {
    const m = String((e && e.message) || e);
    if (/invalid password/i.test(m)) return "Password salah — arsip gak bisa dibuka pakai password itu. Cek lagi ketikannya (huruf besar/kecil ngaruh), lalu coba lagi.";
    if (/encrypted/i.test(m)) return "Arsip ini berpassword — isi password-nya dulu di kotak password di atas, baru download.";
    return `Gagal mengambil "${entry ? entry.name : "file"}". File di dalam arsip mungkin rusak. (${m})`;
  }

  async function openZip(list) {
    const f = [...list][0]; if (!f) return;
    setErr(""); setMsg(""); setEntries([]); setZipPassword(""); setNeedPassword(false); setUnlocked(false);
    if (zipRef.current) { zipRef.current.reader.close().catch(() => {}); zipRef.current = null; }
    setZipName(f.name);
    setBusy("Membaca arsip…");
    try {
      const { ZipReader, BlobReader, configure } = await import("@zip.js/zip.js");
      configure({ useWebWorkers: false });
      const reader = new ZipReader(new BlobReader(f));
      const rawEntries = await reader.getEntries();
      const list2 = rawEntries.map((e) => ({
        path: e.filename, name: baseName(e.filename), dir: e.directory,
        size: e.directory ? null : e.uncompressedSize, encrypted: !!e.encrypted,
      }));
      if (!list2.length) { setErr("Arsip ini kosong, gak ada isinya."); await reader.close().catch(() => {}); }
      else {
        zipRef.current = { reader, raw: new Map(rawEntries.map((e) => [e.filename, e])) };
        setEntries(list2);
        const nFile = list2.filter((e) => !e.dir).length;
        const enc = list2.some((e) => e.encrypted && !e.dir);
        setNeedPassword(enc);
        setMsg(enc
          ? `Kebuka: ${nFile} file di dalam ${f.name}, tapi isinya terkunci password. Isi password-nya di bawah buat download.`
          : `Kebuka: ${nFile} file di dalam ${f.name}.`);
      }
    } catch (e) {
      setErr("File ini gak bisa dibuka. Pastikan formatnya .zip beneran dan gak rusak. (" + (e.message || e) + ")");
    }
    setBusy("");
  }

  async function unlockZip() {
    const enc = entries.filter((e) => e.encrypted && !e.dir).sort((a, b) => (a.size || 0) - (b.size || 0))[0];
    if (!enc || !zipRef.current) return;
    if (!zipPassword) { setErr("Isi password-nya dulu ya."); return; }
    setErr(""); setBusy("Mengecek password…");
    try {
      await extractEntry(enc); // ekstrak file terkecil buat verifikasi password
      setUnlocked(true);
      setMsg("Password benar ✓ Arsip kebuka — sekarang file-nya bisa di-download.");
    } catch (e) {
      setUnlocked(false);
      setErr(zipErrText(e, enc));
    }
    setBusy("");
  }

  async function downloadEntry(entry) {
    if (!zipRef.current) return;
    setErr("");
    if (entry.encrypted && !zipPassword) { setErr("Arsip ini berpassword — isi password-nya dulu di kotak password di atas, baru download."); return; }
    try {
      const blob = await extractEntry(entry);
      if (entry.encrypted) setUnlocked(true);
      dl(blob, entry.name);
    } catch (e) {
      setErr(zipErrText(e, entry));
    }
  }

  async function downloadAll() {
    const fileEntries = entries.filter((e) => !e.dir);
    if (!fileEntries.length || !zipRef.current) return;
    if (fileEntries.some((e) => e.encrypted) && !zipPassword) { setErr("Arsip ini berpassword — isi password-nya dulu di kotak password di atas, baru download."); return; }
    setErr(""); setBusy("Menyiapkan download semua…");
    try {
      for (let i = 0; i < fileEntries.length; i++) {
        setProg(Math.round(((i + 1) / fileEntries.length) * 100));
        const blob = await extractEntry(fileEntries[i]);
        dl(blob, fileEntries[i].name);
        await new Promise((r) => setTimeout(r, 450)); // jeda biar browser gak ngeblokir download beruntun
      }
      if (fileEntries.some((e) => e.encrypted)) setUnlocked(true);
      setMsg("Semua file dikirim buat di-download satu-satu. Kalau ada yang kelewat, browser lu mungkin ngeblokir download beruntun — izinkan dulu, atau download manual per file di bawah.");
    } catch (e) {
      setErr(/invalid password/i.test(String(e && e.message)) ? zipErrText(e) : "Download semua berhenti di tengah — ada file yang gagal diambil dari arsip. Coba download satu-satu.");
    }
    setBusy(""); setProg(0);
  }

  const cur = TOOLS.find((t) => t[0] === tool);
  const totalSize = files.reduce((s, f) => s + f.size, 0);
  return (
    <Shell>
      <p className="eyebrow">Apps <span>/ ZIP</span></p>
      <section className="sec">
        <h1>ZIP <em>tools.</em></h1>
        <p className="lead">Bikin dan buka arsip .zip langsung di browser lu — file gak di-upload ke mana-mana.</p>
        <div className="grid tools">
          {TOOLS.map(([id, name, desc, acc], i) => (
            <button key={id} className={"cell" + (tool === id ? " on" : "")} style={{ "--acc": acc }} onClick={() => switchTool(id)} data-tool={id}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{name}</h3><p>{desc}</p>
            </button>
          ))}
        </div>

        <div className="panel">
          <h2>{cur[1]}</h2>
          {tool === "maker" && <>
            <div className="drop" onClick={() => fileRef.current.click()}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
              <b>Pilih / jatuhkan file di sini</b>
              <span>{files.length ? `${files.length} file dipilih · total ${kb(totalSize)} — klik lagi buat nambah` : "Boleh banyak sekaligus, format apa aja — diproses lokal"}</span>
            </div>
            <input ref={fileRef} type="file" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} data-testid="file-input" />

            {files.length > 0 && <div className="filelist">
              {files.map((f, i) => (
                <div className="frow" key={i}>
                  <span className="fname">{f.name}</span>
                  <span className="fsize">{kb(f.size)}</span>
                  <button className="btn line small-btn" onClick={() => removeFile(i)} aria-label={`Hapus ${f.name} dari daftar`}>Hapus</button>
                </div>
              ))}
            </div>}

            <div className="controls">
              <div className="row">
                <label className="ctl grow">Nama arsip<input value={arcName} onChange={(e) => setArcName(e.target.value)} placeholder="cth: dokumen-lamaran" /></label>
                <label className="ctl">Level kompresi
                  <select value={level} onChange={(e) => setLevel(e.target.value)}>
                    <option value="0">Tanpa kompresi (paling cepat)</option>
                    <option value="1">Cepat</option>
                    <option value="6">Normal</option>
                    <option value="9">Maksimal (paling kecil, lebih lama)</option>
                  </select></label>
              </div>
              <p className="hint">Nama file yang sama persis otomatis dibedakan pakai nomor, jadi gak ada yang ketimpa. Foto/video biasanya udah terkompresi — hasilnya gak akan jauh lebih kecil.</p>
            </div>
          </>}

          {tool === "extractor" && <>
            <div className="drop" onClick={() => fileRef.current.click()}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); openZip(e.dataTransfer.files); }}>
              <b>Pilih / jatuhkan file .zip di sini</b>
              <span>{zipName || "Isi arsip ditampilkan dulu, download-nya terserah lu — diproses lokal"}</span>
            </div>
            <input ref={fileRef} type="file" accept=".zip,application/zip" hidden onChange={(e) => { openZip(e.target.files); e.target.value = ""; }} data-testid="file-input" />

            {needPassword && <div className="controls" style={{ marginTop: 18 }}>
              <div className="row">
                <label className="ctl grow">Password arsip 🔒
                  <input type="password" value={zipPassword} autoComplete="off" placeholder="Password buat buka .zip ini"
                    onChange={(e) => { setZipPassword(e.target.value); setUnlocked(false); }}
                    onKeyDown={(e) => { if (e.key === "Enter") unlockZip(); }} data-testid="password-input" /></label>
                <button className="btn blue" onClick={unlockZip} disabled={!!busy || !zipPassword} data-testid="unlock-btn" style={{ minHeight: 46 }}>
                  {unlocked ? "Terbuka ✓" : "Buka dengan Password"}
                </button>
              </div>
              <p className="hint">Arsip ini terkunci (terenkripsi). Password cuma dipakai di browser lu buat ngebuka isinya — gak dikirim ke mana-mana, gak disimpan.</p>
            </div>}

            {entries.length > 0 && <div className="filelist">
              {entries.map((e) => (
                <div className="frow" key={e.path}>
                  <span className="fname">{e.dir ? "📁 " : e.encrypted ? "🔒 " : ""}{e.path}</span>
                  <span className="fsize">{e.dir ? "folder" : kb(e.size)}</span>
                  {!e.dir && <button className="btn line small-btn" onClick={() => downloadEntry(e)}>⬇ Download</button>}
                </div>
              ))}
            </div>}
            {entries.some((e) => !e.dir) && <p className="hint" style={{ marginTop: 14 }}>Download semua = file dikirim satu-satu berurutan (struktur folder gak ikut). Browser kadang minta izin download beruntun — izinkan ya.</p>}
          </>}

          {busy && <p className="status">{busy}{prog ? ` ${prog}%` : ""}</p>}
          {prog > 0 && busy && <div className="bar"><i style={{ width: prog + "%" }} /></div>}
          {err && <p className="err">{err}</p>}
          {msg && <p className="okmsg">{msg}</p>}

          {tool === "maker" && <button className="btn blue big" onClick={makeZip} disabled={!!busy || !files.length} data-testid="run-btn">
            {busy ? "Lagi proses…" : "Buat File ZIP"}
          </button>}
          {tool === "extractor" && entries.some((e) => !e.dir) && <button className="btn blue big" onClick={downloadAll} disabled={!!busy} data-testid="run-btn">
            {busy ? "Lagi proses…" : `⬇ Download Semua (${entries.filter((e) => !e.dir).length} file)`}
          </button>}

          {result && tool === "maker" && <div className="result">
            <p className="mono small">Hasil · {result.info}</p>
            <button className="btn big" onClick={() => dl(result.blob, result.name)} data-testid="download-btn">⬇ Download {result.name}</button>
          </div>}
        </div>
      </section>
      <style jsx>{`
        .tools{grid-template-columns:repeat(2,1fr)}
        .tools .cell h3{font-size:19px}.tools .cell p{font-size:13px}
        .panel{border:1px solid var(--line);margin-top:36px;padding:28px;background:color-mix(in srgb,var(--bg) 60%,#fff)}
        main[data-dark="1"] .panel{background:rgba(255,255,255,.03)}
        .panel h2{font-family:Archivo,sans-serif;font-size:clamp(28px,4vw,42px);font-weight:800;margin:0 0 20px}
        .drop{border:2px dashed var(--line);padding:34px 20px;text-align:center;cursor:pointer;display:flex;flex-direction:column;gap:8px}
        .drop b{font-family:Archivo,sans-serif;font-size:20px}.drop span{color:var(--mut);font-size:14px;word-break:break-all}
        .filelist{margin-top:20px;border:1px solid var(--line)}
        .frow{display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid var(--line)}
        .frow:last-child{border-bottom:none}
        .fname{flex:1;min-width:0;word-break:break-all;font-size:15px}
        .fsize{font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--mut);white-space:nowrap}
        .small-btn{min-height:40px;padding:0 16px;flex:none}
        .controls{margin:22px 0;display:flex;flex-direction:column;gap:14px}
        .row{display:flex;gap:14px;flex-wrap:wrap;align-items:end}
        .ctl{display:flex;flex-direction:column;gap:7px;font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--mut)}
        .ctl.grow{flex:1;min-width:180px}
        .ctl input,.ctl select{font:inherit;font-size:15px;letter-spacing:0;text-transform:none;color:var(--ink);background:var(--bg);border:1px solid var(--line);padding:11px 12px;min-height:46px}
        .hint{color:var(--mut);line-height:1.55;margin:0;max-width:640px}
        .big{width:100%;min-height:58px;margin-top:18px}
        .status{font-family:"Geist Mono",monospace;font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:var(--blue);margin-top:18px}
        .bar{height:8px;border:1px solid var(--line);margin:10px 0}.bar i{display:block;height:100%;background:var(--blue);transition:width .3s}
        .err{color:#c92a2a;line-height:1.55}.okmsg{color:#2b8a3e;line-height:1.55}
        .small{font-size:11px;color:var(--mut)}
        .result{margin-top:28px;border-top:1px solid var(--line);padding-top:22px;display:flex;flex-direction:column;gap:16px}
        @media(max-width:600px){.tools{grid-template-columns:1fr}.panel{padding:18px}.tools .cell{padding:16px}.frow{flex-wrap:wrap}}
      `}</style>
    </Shell>
  );
}
