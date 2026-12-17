"use client";
import { useRef, useState } from "react";
import Shell from "../shell";

const TOOLS = [
  ["mp3", "Video to MP3", "Ambil audio dari video, simpan jadi MP3.", "#d6336c"],
];

const kb = (b) => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(2) + " MB";
const fmtDur = (s) => !isFinite(s) || s == null ? "?" : s < 60 ? Math.round(s) + " detik" : Math.floor(s / 60) + " mnt " + Math.round(s % 60) + " dtk";
const mp3Bytes = (bitrateKbps, durSec) => Math.round(bitrateKbps * 1000 / 8 * durSec);
const base = (n) => (n || "video").replace(/\.[^.]+$/, "");
function dl(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

export default function VideoTools() {
  const [tool] = useState("mp3");
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [duration, setDuration] = useState(null);
  const [bitrate, setBitrate] = useState("192");
  const [autoNote, setAutoNote] = useState("");
  const [busy, setBusy] = useState("");
  const [stage, setStage] = useState("");
  const [prog, setProg] = useState(0);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [result, setResult] = useState(null); // {blob,name,info,url}
  const fileRef = useRef(null);
  const ffmpegRef = useRef(null);
  const runRef = useRef(0); // id proses aktif; hasil proses lama (habis dibatalkan) diabaikan
  const manualBitrateRef = useRef(false);

  function pick(list) {
    const f = [...list][0]; if (!f) return;
    setErr(""); setMsg(""); setResult(null); setProg(0); setDuration(null); setAutoNote("");
    setFile(f); setVideoUrl(URL.createObjectURL(f));
    // durasi dibaca dari metadata video (element sementara, file gak di-upload)
    const url = URL.createObjectURL(f);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => {
      const d = isFinite(v.duration) ? v.duration : null;
      setDuration(d);
      URL.revokeObjectURL(url);
      const besar = f.size > 100 * 1048576 || (d != null && d > 600);
      if (besar && !manualBitrateRef.current) {
        setBitrate("128");
        setAutoNote(`Video ini ${d != null && d > 600 ? "panjang (" + fmtDur(d) + ")" : "besar (" + kb(f.size) + ")"} — kualitas otomatis diturunkan ke 128 kbps biar hasil MP3 gak kegedean dan prosesnya lebih ringan. Mau tetap lebih jernih? Ganti aja di pilihan kualitas di bawah, keputusan lu yang menang.`);
      }
    };
    v.onerror = () => URL.revokeObjectURL(url);
    v.src = url;
    if (f.size > 200 * 1048576) {
      setMsg("Peringatan: file ini di atas 200 MB. Di HP kentang prosesnya bisa sangat lama atau gagal karena memori — kalau bisa, potong dulu videonya jadi lebih pendek.");
    }
  }

  async function loadFfmpeg(runId) {
    if (ffmpegRef.current && ffmpegRef.current.loaded) return ffmpegRef.current;
    setStage("Tahap 1 dari 3 · Mengunduh mesin konversi");
    setBusy("Mengunduh mesin konversi (±30 MB, sekali aja — habis ini ke-cache browser)…");
    let FFmpeg, toBlobURL;
    try {
      ({ FFmpeg } = await import(/* turbopackIgnore: true */ "https://unpkg.com/@ffmpeg/ffmpeg@0.12.15/dist/esm/index.js"));
      ({ toBlobURL } = await import(/* turbopackIgnore: true */ "https://unpkg.com/@ffmpeg/util@0.12.2/dist/esm/index.js"));
    } catch {
      throw new Error("Modul konversi gagal dimuat. Coba refresh halaman ini.");
    }
    const ffmpeg = new FFmpeg();
    ffmpegRef.current = ffmpeg; // simpan duluan biar tombol Batal bisa terminate() walau masih loading
    ffmpeg.on("progress", ({ progress }) => {
      if (runRef.current === runId && progress > 0 && progress <= 1) setProg(Math.round(progress * 100));
    });
    const coreBase = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";
    try {
      await ffmpeg.load({
        classWorkerURL: window.location.origin + "/ffmpeg/worker.js",
        coreURL: await toBlobURL(`${coreBase}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${coreBase}/ffmpeg-core.wasm`, "application/wasm"),
      });
    } catch (e) {
      if (ffmpegRef.current === ffmpeg) ffmpegRef.current = null;
      throw new Error("Mesin konversi (ffmpeg) gagal dimuat (" + (e && e.message ? e.message : e) + "). Cek koneksi internet lu, lalu coba lagi — file video lu tetap aman, gak ke mana-mana.");
    }
    return ffmpeg;
  }

  function cancel() {
    runRef.current++; // proses yang lagi jalan dianggap basi, hasilnya diabaikan
    const ff = ffmpegRef.current;
    ffmpegRef.current = null; // reset biar percobaan berikutnya bikin mesin baru yang bersih
    if (ff) { try { ff.terminate(); } catch { /* worker udah mati */ } }
    setBusy(""); setStage(""); setProg(0);
    setMsg("Dibatalkan ✓ Mesin konversi dihentikan beneran. File video lu aman — mau coba lagi tinggal klik Konversi (mesinnya diunduh/disiapkan ulang).");
  }

  async function convert() {
    if (!file) { setErr("Pilih video dulu ya."); return; }
    const runId = ++runRef.current;
    const masihAktif = () => runRef.current === runId;
    setErr(""); setMsg(""); setResult(null); setProg(0);
    try {
      const ffmpeg = await loadFfmpeg(runId);
      if (!masihAktif()) return;
      const { fetchFile } = await import(/* turbopackIgnore: true */ "https://unpkg.com/@ffmpeg/util@0.12.2/dist/esm/index.js");
      if (!masihAktif()) return;
      const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
      const inName = "input." + ext, outName = "output.mp3";
      setStage("Tahap 2 dari 3 · Menyiapkan video");
      setBusy("Menyiapkan video (memasukkan file ke mesin konversi)…");
      await ffmpeg.writeFile(inName, await fetchFile(file));
      if (!masihAktif()) return;
      setStage("Tahap 3 dari 3 · Konversi ke MP3");
      setBusy(`Mengonversi ke MP3 ${bitrate} kbps… jangan tutup tab ini`);
      const code = await ffmpeg.exec(["-i", inName, "-vn", "-codec:a", "libmp3lame", "-b:a", bitrate + "k", outName]);
      if (!masihAktif()) return;
      if (code !== 0) {
        throw new Error("Konversi gagal. Video ini mungkin gak punya trek audio, atau formatnya gak didukung. Coba video lain (MP4/MOV/WEBM paling aman).");
      }
      const data = await ffmpeg.readFile(outName);
      await ffmpeg.deleteFile(inName).catch(() => {});
      await ffmpeg.deleteFile(outName).catch(() => {});
      if (!masihAktif()) return;
      if (!data || !data.length) throw new Error("Hasil MP3-nya kosong — video ini sepertinya gak punya audio.");
      const blob = new Blob([data.buffer ?? data], { type: "audio/mpeg" });
      setResult({ blob, name: base(file.name) + ".mp3", info: `${kb(file.size)} → ${kb(blob.size)} · ${bitrate} kbps`, url: URL.createObjectURL(blob) });
      setMsg("Jadi! Dengarkan dulu buat mastiin, baru download.");
    } catch (e) {
      if (masihAktif()) setErr(e.message || String(e));
    }
    if (masihAktif()) { setBusy(""); setStage(""); setProg(0); }
  }

  const cur = TOOLS.find((t) => t[0] === tool);
  return (
    <Shell>
      <p className="eyebrow">Apps <span>/ Video</span></p>
      <section className="sec">
        <h1>Video <em>tools.</em></h1>
        <p className="lead">Ambil audio dari video langsung di browser lu — file gak di-upload ke mana-mana.</p>
        <div className="grid tools">
          {TOOLS.map(([id, name, desc, acc], i) => (
            <button key={id} className={"cell" + (tool === id ? " on" : "")} style={{ "--acc": acc }} data-tool={id}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{name}</h3><p>{desc}</p>
            </button>
          ))}
        </div>

        <div className="panel">
          <h2>{cur[1]}</h2>
          <div className="drop" onClick={() => fileRef.current.click()}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files); }}>
            <b>Pilih / jatuhkan video di sini</b>
            <span>{file ? `${file.name} · ${kb(file.size)}` : "MP4, MOV, WEBM, MKV — diproses lokal"}</span>
          </div>
          <input ref={fileRef} type="file" accept="video/*,.mkv,.mov,.webm,.mp4" hidden
            onChange={(e) => { pick(e.target.files); e.target.value = ""; }} data-testid="file-input" />

          {videoUrl && <video className="preview" src={videoUrl} controls playsInline />}

          <div className="controls">
            <div className="row">
              <label className="ctl">Kualitas MP3
                <select value={bitrate} data-testid="bitrate-select" onChange={(e) => { manualBitrateRef.current = true; setBitrate(e.target.value); setAutoNote(""); }}>
                  <option value="128">128 kbps — kecil, cukup buat voice note</option>
                  <option value="192">192 kbps — seimbang (disarankan)</option>
                  <option value="320">320 kbps — paling jernih, file lebih besar</option>
                </select></label>
            </div>
            {autoNote && <p className="hint" data-testid="auto-note">⚠ {autoNote}</p>}
            {file && duration != null && (
              <div className="estimate" data-testid="estimate">
                <p className="mono small" style={{ margin: "0 0 8px" }}>Estimasi sebelum proses</p>
                <p style={{ margin: "0 0 6px", lineHeight: 1.6 }}>
                  Durasi <b>{fmtDur(duration)}</b> · file {kb(file.size)} → MP3 <b>{bitrate} kbps ≈ {kb(mp3Bytes(+bitrate, duration))}</b>
                  {" "}(128 kbps ≈ {kb(mp3Bytes(128, duration))} · 192 ≈ {kb(mp3Bytes(192, duration))} · 320 ≈ {kb(mp3Bytes(320, duration))})
                </p>
                <p style={{ margin: 0, lineHeight: 1.6, color: "var(--mut)" }}>
                  Perkiraan waktu kasar: di HP kentang konversinya bisa {fmtDur(Math.max(5, duration * 0.3))}–{fmtDur(Math.max(15, duration * 1.5))}
                  {duration > 600 ? " — video sepanjang ini mending dipotong dulu kalau bisa" : ""}, belum termasuk unduhan mesin ±30 MB di percobaan pertama.
                  Ini estimasi, hasil aslinya tergantung HP dan videonya.
                </p>
              </div>
            )}
            {file && duration == null && <p className="hint">Durasi video gak kebaca dari metadata-nya, jadi estimasi ukuran MP3 gak bisa dihitung — prosesnya tetap bisa jalan.</p>}
            <p className="hint">Jujur-jujuran: konversi jalan pakai mesin ffmpeg di dalam browser. Pertama kali ada unduhan mesin ±30 MB. Video panjang / file besar di HP kentang bisa makan waktu lama dan baterai — video pendek (di bawah ±200 MB) paling aman. Selama proses, jangan tutup atau pindah tab lama-lama.</p>
          </div>

          {busy && <p className="status" data-testid="stage">{stage ? stage + " · " : ""}{busy}{prog ? ` ${prog}%` : ""}</p>}
          {busy && <div className="bar"><i style={{ width: Math.max(prog, 4) + "%" }} /></div>}
          {err && <p className="err">{err}</p>}
          {msg && <p className="okmsg">{msg}</p>}

          <button className="btn blue big" onClick={convert} disabled={!!busy || !file} data-testid="run-btn">
            {busy ? `Lagi proses…${prog ? " " + prog + "%" : ""}` : "Konversi ke MP3"}
          </button>
          {busy && <button className="btn big" onClick={cancel} data-testid="cancel-btn" style={{ marginTop: 12 }}>✕ Batalkan Proses</button>}

          {result && <div className="result">
            <p className="mono small">Hasil · {result.info}</p>
            <audio src={result.url} controls style={{ width: "100%" }} />
            <button className="btn big" onClick={() => dl(result.blob, result.name)} data-testid="download-btn">⬇ Download {result.name}</button>
          </div>}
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
        .preview{max-width:100%;max-height:420px;display:block;margin:20px auto;border:1px solid var(--line);background:#000}
        .controls{margin:22px 0;display:flex;flex-direction:column;gap:14px}
        .row{display:flex;gap:14px;flex-wrap:wrap;align-items:end}
        .ctl{display:flex;flex-direction:column;gap:7px;font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--mut)}
        .ctl select{font:inherit;font-size:15px;letter-spacing:0;text-transform:none;color:var(--ink);background:var(--bg);border:1px solid var(--line);padding:11px 12px;min-height:46px;max-width:100%}
        .hint{color:var(--mut);line-height:1.55;margin:0;max-width:680px}
        .estimate{border:1px solid var(--line);padding:16px 18px;max-width:680px}
        .big{width:100%;min-height:58px}
        .status{font-family:"Geist Mono",monospace;font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:var(--blue)}
        .bar{height:8px;border:1px solid var(--line);margin:10px 0}.bar i{display:block;height:100%;background:var(--blue);transition:width .3s}
        .err{color:#c92a2a;line-height:1.55}.okmsg{color:#2b8a3e;line-height:1.55}
        .small{font-size:11px;color:var(--mut)}
        .result{margin-top:28px;border-top:1px solid var(--line);padding-top:22px;display:flex;flex-direction:column;gap:16px}
        @media(max-width:600px){.tools{grid-template-columns:1fr}.panel{padding:18px}.tools .cell{padding:16px}}
      `}</style>
    </Shell>
  );
}
