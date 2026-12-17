"use client";
import { useEffect, useRef, useState } from "react";
import Shell from "../shell";

const TOOLS = [
  ["merge", "Merge PDF", "Gabung banyak PDF jadi satu, urutan bisa digeser.", "#e8590c"],
  ["split", "Split PDF", "Pecah per halaman jadi ZIP, atau ambil rentang halaman.", "#1659c4"],
  ["organize", "Organize Pages", "Lihat thumbnail & atur ulang urutan halaman.", "#0ca678"],
  ["remove", "Remove Pages", "Pilih halaman yang mau dibuang.", "#d6336c"],
  ["extract", "Extract Pages", "Ambil halaman pilihan jadi PDF baru.", "#7048e8"],
  ["compress", "Compress PDF", "Perkecil ukuran file, hasil sebelum → sesudah jujur.", "#1098ad"],
  ["img2pdf", "Image to PDF", "Gambar jadi PDF: A4, Letter, atau ukuran asli.", "#f08c00"],
  ["pdf2img", "PDF to Image", "Tiap halaman jadi PNG/JPG, ZIP atau satuan.", "#2f9e44"],
  ["text", "PDF to Text", "Ambil teksnya, tampil & download .txt.", "#868e96"],
  ["word", "PDF to Word", "Teks PDF jadi dokumen .docx sederhana.", "#1c4fd8"],
  ["sign", "Sign PDF", "Gambar / upload tanda tangan, tempel ke halaman.", "#101014"],
  ["rotate", "Rotate PDF", "Putar 90° / 180° / 270°, semua atau halaman tertentu.", "#e8590c"],
  ["pagenum", "Page Numbers", "Nomor halaman atas/bawah, format & mulai dari bebas.", "#1659c4"],
  ["watermark", "Watermark", "Teks diagonal transparan di semua halaman.", "#0ca678"],
  ["protect", "Protect PDF", "Kunci PDF pakai password AES-256.", "#d6336c"],
  ["unlock", "Unlock PDF", "Buka kunci PDF yang password-nya lu tahu.", "#7048e8"],
];
const MULTI = ["merge", "img2pdf"];
const THUMB_TOOLS = ["organize", "remove", "extract"];

const kb = (b) => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(2) + " MB";
const base = (n) => (n || "dokumen").replace(/\.[^.]+$/, "");
function dl(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const toBlob = (c, type = "image/png", q) => new Promise((r) => c.toBlob(r, type, q));
const pdfBlob = (bytes) => new Blob([bytes], { type: "application/pdf" });
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const escXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// "1-3, 5, 8-10" -> [0,1,2,4,7,8,9] (0-based, unik, urut sesuai tulisan)
function parsePages(str, count) {
  const out = [];
  for (const part of String(str).split(",")) {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) throw new Error(`Format halaman "${part.trim()}" gak valid. Contoh: 1-3, 5, 8-10`);
    let a = +m[1], b = m[2] ? +m[2] : a;
    if (a > b) [a, b] = [b, a];
    if (a < 1 || b > count) throw new Error(`Halaman harus antara 1–${count}.`);
    for (let i = a; i <= b; i++) if (!out.includes(i - 1)) out.push(i - 1);
  }
  if (!out.length) throw new Error("Isi dulu halaman yang dimaksud, cth: 1-3, 5");
  return out;
}

let pdfjsP = null;
function pdfjs() {
  if (!pdfjsP) pdfjsP = import("pdfjs-dist").then((m) => {
    // Worker dibundel Next dari node_modules (versi selalu sama dgn lib-nya,
    // gak tergantung CDN). Fallback CDN versi sama kalau bundling worker gagal.
    try { m.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString(); }
    catch { m.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs"; }
    return m;
  });
  return pdfjsP;
}
async function openPdfJs(file, password) {
  const m = await pdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  try { return await m.getDocument({ data, password: password || undefined }).promise; }
  catch (e) {
    if (/password/i.test(e?.name + e?.message)) throw new Error("PDF ini terkunci password. Pakai tool Unlock PDF dulu, atau password-nya salah.");
    // worker dari bundel gagal jalan -> coba CDN sekali
    if (!/cdn\.jsdelivr/.test(m.GlobalWorkerOptions.workerSrc)) {
      m.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs";
      return m.getDocument({ data: new Uint8Array(await file.arrayBuffer()), password: password || undefined }).promise;
    }
    throw e;
  }
}
async function renderPage(pdf, n, scale) {
  const page = await pdf.getPage(n);
  const vp = page.getViewport({ scale });
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(vp.width)); c.height = Math.max(1, Math.round(vp.height));
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvas: c, canvasContext: ctx, viewport: vp }).promise;
  return c;
}
// Ekstrak teks terstruktur: baris digabung jadi paragraf berdasarkan jarak Y,
// heading dideteksi dari ukuran font relatif terhadap ukuran body (median berbobot panjang teks).
// Hasil per halaman: [{type:"h1"|"h2"|"p", text}]
async function extractStructured(file, setBusy) {
  const pdf = await openPdfJs(file);
  const rawPages = [];
  const sizeWeight = new Map();
  for (let i = 1; i <= pdf.numPages; i++) {
    setBusy(`Mengambil teks halaman ${i}/${pdf.numPages}…`);
    const tc = await (await pdf.getPage(i)).getTextContent();
    const items = [];
    for (const it of tc.items) {
      if (!("str" in it) || !it.str.trim()) continue;
      const size = Math.hypot(it.transform[2], it.transform[3]) || it.height || 12;
      items.push({ str: it.str, x: it.transform[4], y: it.transform[5], size, w: it.width || 0, font: it.fontName || "" });
      const key = Math.round(size * 2) / 2;
      sizeWeight.set(key, (sizeWeight.get(key) || 0) + it.str.trim().length);
    }
    rawPages.push(items);
  }
  // ukuran body = ukuran font dengan total karakter terbanyak
  let body = 12, best = -1;
  for (const [s, w] of sizeWeight) if (w > best) { best = w; body = s; }
  const kindOf = (size, font) =>
    size >= body * 1.7 ? "h1" : size >= body * 1.3 || (size >= body * 1.15 && /bold/i.test(font)) ? "h2" : "p";

  return rawPages.map((items) => {
    // kelompokkan item jadi baris (y berdekatan), urut atas->bawah, kiri->kanan
    const lines = [];
    for (const it of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) {
      const line = lines.find((l) => Math.abs(l.y - it.y) <= Math.max(2, it.size * 0.4));
      if (line) { line.items.push(it); line.size = Math.max(line.size, it.size); }
      else lines.push({ y: it.y, size: it.size, items: [it] });
    }
    lines.sort((a, b) => b.y - a.y);
    const blocks = [];
    let prev = null;
    for (const line of lines) {
      line.items.sort((a, b) => a.x - b.x);
      let text = "";
      let prevEnd = null;
      for (const it of line.items) {
        if (prevEnd !== null && it.x - prevEnd > line.size * 0.25 && !text.endsWith(" ") && !it.str.startsWith(" ")) text += " ";
        text += it.str;
        prevEnd = it.x + it.w;
      }
      text = text.replace(/\s+/g, " ").trim();
      if (!text) continue;
      const kind = kindOf(line.size, line.items[0].font);
      const gap = prev ? prev.y - line.y : Infinity;
      const leading = Math.max(prev?.size || body, line.size) * 1.35;
      const last = blocks[blocks.length - 1];
      // gabung ke paragraf sebelumnya kalau sama-sama paragraf & jarak baris normal
      if (kind === "p" && last?.type === "p" && gap <= leading * 1.45) {
        last.text += (last.text.endsWith("-") ? "" : " ") + text;
      } else blocks.push({ type: kind, text });
      prev = line;
    }
    return blocks;
  });
}
const blocksToText = (pages) => pages.map((blocks, i) =>
  `— Halaman ${i + 1} —\n` + blocks.map((b) => b.text).join("\n\n")).join("\n\n");
// Compress "seimbang": teks tetap utuh. Gambar JPEG tertanam yang besar
// di-encode ulang kualitas lebih rendah (dan diperkecil kalau >1600px),
// metadata & anotasi dibuang, struktur dirapikan object streams.
// Hanya mengganti stream kalau hasilnya benar-benar lebih kecil.
async function compressSeimbang(file, quality, setBusy) {
  const { PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFArray } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer());
  // buang metadata
  try {
    doc.setTitle(""); doc.setAuthor(""); doc.setSubject(""); doc.setKeywords([]);
    doc.setCreator(""); doc.setProducer("");
    const catalog = doc.catalog;
    catalog.delete(PDFName.of("Metadata"));
    catalog.delete(PDFName.of("PieceInfo"));
  } catch { /* metadata opsional */ }
  // buang anotasi tiap halaman
  for (const page of doc.getPages()) { try { page.node.delete(PDFName.of("Annots")); } catch { } }

  let found = 0, replaced = 0, savedImg = 0;
  const targets = [];
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const d = obj.dict;
    if (d.lookupMaybe(PDFName.of("Subtype"), PDFName)?.decodeText() !== "Image") continue;
    const filter = d.lookup(PDFName.of("Filter"));
    const isDct = filter instanceof PDFName
      ? filter.decodeText() === "DCTDecode"
      : filter instanceof PDFArray && filter.size() === 1 && filter.lookupMaybe(0, PDFName)?.decodeText() === "DCTDecode";
    if (!isDct) continue;
    const cs = d.lookupMaybe(PDFName.of("ColorSpace"), PDFName)?.decodeText();
    if (cs && cs !== "DeviceRGB" && cs !== "DeviceGray") continue; // CMYK dll: jangan sentuh
    if (d.has(PDFName.of("SMask")) || d.has(PDFName.of("Mask"))) continue;
    const bytes = obj.getContents();
    if (bytes.length < 30 * 1024) continue; // kecil: gak worth risiko
    targets.push({ ref, obj, bytes, w: d.lookupMaybe(PDFName.of("Width"), PDFNumber)?.asNumber() || 0, h: d.lookupMaybe(PDFName.of("Height"), PDFNumber)?.asNumber() || 0 });
  }
  for (const t of targets) {
    found++;
    setBusy(`Mengompres gambar tertanam ${found}/${targets.length}…`);
    try {
      const bmp = await createImageBitmap(new Blob([t.bytes], { type: "image/jpeg" }));
      const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(bmp.width * scale));
      c.height = Math.max(1, Math.round(bmp.height * scale));
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close?.();
      const blob = await toBlob(c, "image/jpeg", quality / 100);
      const newBytes = new Uint8Array(await blob.arrayBuffer());
      if (newBytes.length < t.bytes.length * 0.97) {
        const dict = t.obj.dict.clone(doc.context);
        dict.set(PDFName.of("Width"), PDFNumber.of(c.width));
        dict.set(PDFName.of("Height"), PDFNumber.of(c.height));
        dict.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"));
        dict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
        dict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
        dict.delete(PDFName.of("DecodeParms"));
        dict.delete(PDFName.of("Length")); // dihitung ulang saat save
        doc.context.assign(t.ref, PDFRawStream.of(dict, newBytes));
        replaced++; savedImg += t.bytes.length - newBytes.length;
      }
    } catch { /* gambar gagal di-decode: biarkan apa adanya */ }
  }
  const bytes = await doc.save({ useObjectStreams: true });
  return { bytes, found, replaced, savedImg };
}
const friendly = (e) => {
  const m = e?.message || String(e);
  if (/password incorrect/i.test(m)) return "Password salah. Cek lagi huruf besar/kecilnya.";
  if (/encrypted/i.test(m)) return "PDF ini terkunci password. Buka dulu pakai tool Unlock PDF.";
  if (/winansi|encode/i.test(m)) return "Teks mengandung karakter yang gak didukung font PDF standar (emoji/simbol tertentu). Pakai huruf/angka biasa ya.";
  if (/invalid|parse|header|xref|trailer/i.test(m)) return "File ini gak bisa dibaca sebagai PDF (mungkin rusak / bukan PDF). (" + m + ")";
  return m;
};

export default function PdfTools() {
  const [tool, setTool] = useState("merge");
  const [files, setFiles] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [thumb1, setThumb1] = useState("");
  const [thumbs, setThumbs] = useState([]);
  const [order, setOrder] = useState([]);
  const [selected, setSelected] = useState([]);
  const [result, setResult] = useState(null); // {blob,name,info}
  const [textOut, setTextOut] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const fileRef = useRef(null);
  const sigFileRef = useRef(null);
  const sigCanvasRef = useRef(null);
  const sigDrawn = useRef(false);
  const inspectedFor = useRef("");
  // controls
  const [splitMode, setSplitMode] = useState("perhalaman");
  const [range, setRange] = useState("");
  const [compMode, setCompMode] = useState("seimbang");
  const [compQ, setCompQ] = useState(65);
  const [compScale, setCompScale] = useState("1.5");
  const [pageSize, setPageSize] = useState("a4");
  const [margin, setMargin] = useState(36);
  const [imgFmt, setImgFmt] = useState("image/png");
  const [imgScale, setImgScale] = useState("2");
  const [imgOut, setImgOut] = useState("zip");
  const [sigPage, setSigPage] = useState(1);
  const [sigPos, setSigPos] = useState("kanan-bawah");
  const [sigW, setSigW] = useState(160);
  const [sigFile, setSigFile] = useState(null);
  const [sigXY, setSigXY] = useState(null); // posisi bebas: {x,y} pojok kiri-atas, fraksi 0..1 dari halaman
  const [sigPageImg, setSigPageImg] = useState("");
  const [sigPageSize, setSigPageSize] = useState(null); // {w,h} dalam pt
  const [sigImgUrl, setSigImgUrl] = useState("");
  const [sigAspect, setSigAspect] = useState(220 / 640); // tinggi/lebar gambar tanda tangan
  const sigDrag = useRef(null);
  const sigPreviewRef = useRef(null);
  const [rotAngle, setRotAngle] = useState("90");
  const [rotScope, setRotScope] = useState("semua");
  const [rotPages, setRotPages] = useState("");
  const [pnPos, setPnPos] = useState("bawah-tengah");
  const [pnFmt, setPnFmt] = useState("halaman-dari");
  const [pnStart, setPnStart] = useState(1);
  const [pnSkipFirst, setPnSkipFirst] = useState(false);
  const [wmText, setWmText] = useState("RAHASIA");
  const [wmOpacity, setWmOpacity] = useState(18);
  const [wmSize, setWmSize] = useState(64);
  const [wmColor, setWmColor] = useState("#1659c4");
  const [wmDiagonal, setWmDiagonal] = useState(true);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwOwner, setPwOwner] = useState("");
  const [algo, setAlgo] = useState("AES-256");
  const [permPrint, setPermPrint] = useState(true);
  const [permCopy, setPermCopy] = useState(true);
  const [permModify, setPermModify] = useState(false);

  const file = files[0] || null;
  const isImgTool = tool === "img2pdf";

  async function inspect(f, full, quiet) {
    if (!f) return;
    const key = f.name + f.size + (full ? ":full" : ":one");
    if (inspectedFor.current === key) return;
    inspectedFor.current = key;
    try {
      setBusy(full ? "Membuat thumbnail halaman…" : "Membaca PDF…");
      const pdf = await openPdfJs(f);
      setPageCount(pdf.numPages);
      setOrder(pdf.numPages ? Array.from({ length: pdf.numPages }, (_, i) => i) : []);
      setSelected(Array(pdf.numPages).fill(false));
      const c1 = await renderPage(pdf, 1, 0.6);
      setThumb1(c1.toDataURL("image/jpeg", 0.8));
      if (full) {
        const cap = Math.min(pdf.numPages, 120);
        const arr = [];
        for (let i = 1; i <= cap; i++) {
          setBusy(`Thumbnail halaman ${i}/${cap}…`);
          arr.push((await renderPage(pdf, i, 0.35)).toDataURL("image/jpeg", 0.7));
        }
        setThumbs(arr);
        if (pdf.numPages > cap) setMsg(`PDF ${pdf.numPages} halaman — thumbnail ditampilkan ${cap} pertama. Halaman sisanya tetap ikut diproses sesuai pilihan lu.`);
      } else setThumbs([]);
    } catch (e) { if (!quiet) setErr(friendly(e)); setPageCount(0); setThumb1(""); }
    setBusy("");
  }

  function pick(list) {
    const arr = [...list]; if (!arr.length) return;
    setErr(""); setMsg(""); setResult(null); setTextOut(""); setSigXY(null);
    setFiles(MULTI.includes(tool) ? [...files, ...arr] : [arr[0]]);
    if (!MULTI.includes(tool)) { inspectedFor.current = ""; inspect(arr[0], THUMB_TOOLS.includes(tool), tool === "unlock"); }
  }
  function switchTool(id) {
    setTool(id); setResult(null); setTextOut(""); setErr(""); setMsg(""); setPw(""); setPw2(""); setPwOwner("");
    sigDrawn.current = false; // canvas tanda tangan unmount saat pindah tool
    if ((id === "img2pdf") !== (tool === "img2pdf")) { // beda jenis file: mulai bersih
      setFiles([]); setPageCount(0); setThumb1(""); setThumbs([]); inspectedFor.current = "";
      return;
    }
    if (file && id !== "img2pdf" && id !== "merge") inspect(file, THUMB_TOOLS.includes(id), id === "unlock");
  }
  useEffect(() => { // canvas tanda tangan: latar transparan, garis ink
    const c = sigCanvasRef.current; if (!c) return;
    const ctx = c.getContext("2d");
    ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#101014";
  }, [tool]);

  // Sign: render halaman terpilih buat preview posisi bebas (drag)
  useEffect(() => {
    if (tool !== "sign" || !file) { setSigPageImg(""); setSigPageSize(null); return; }
    let dead = false;
    (async () => {
      try {
        const pdf = await openPdfJs(file);
        const pno = Math.min(Math.max(1, +sigPage || 1), pdf.numPages);
        const page = await pdf.getPage(pno);
        const vp = page.getViewport({ scale: 1 });
        const c = await renderPage(pdf, pno, 1.4);
        if (dead) return;
        setSigPageSize({ w: vp.width, h: vp.height });
        setSigPageImg(c.toDataURL("image/jpeg", 0.85));
      } catch { if (!dead) { setSigPageImg(""); setSigPageSize(null); } }
    })();
    return () => { dead = true; };
  }, [tool, file, sigPage]);

  // Sign: gambar tanda tangan buat overlay (upload menang atas gambar tangan)
  useEffect(() => {
    if (!sigFile) return;
    const url = URL.createObjectURL(sigFile);
    const img = new Image();
    img.onload = () => { setSigAspect(img.naturalHeight / img.naturalWidth); setSigImgUrl(url); };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [sigFile]);

  const sigH = sigW * sigAspect;
  function applyPreset(name) {
    setSigPos(name);
    if (!sigPageSize) { setSigXY(null); return; }
    const { w: W, h: H } = sigPageSize, m = 36, w = +sigW, h = sigH;
    const pt = {
      "kanan-bawah": [W - m - w, H - m - h], "kiri-bawah": [m, H - m - h], "tengah-bawah": [(W - w) / 2, H - m - h],
      "kanan-atas": [W - m - w, m], "kiri-atas": [m, m], "tengah": [(W - w) / 2, (H - h) / 2],
    }[name]; // [x, yDariAtas] dalam pt
    if (pt) setSigXY({ x: pt[0] / W, y: pt[1] / H });
  }
  // posisi efektif overlay (default kanan-bawah sebelum user menggeser)
  const sigEffXY = sigXY || (sigPageSize ? {
    x: (sigPageSize.w - 36 - sigW) / sigPageSize.w,
    y: (sigPageSize.h - 36 - sigH) / sigPageSize.h,
  } : { x: 0.6, y: 0.8 });
  function sigDragDown(e) {
    const box = sigPreviewRef.current?.getBoundingClientRect(); if (!box) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    sigDrag.current = { dx: (e.clientX - box.left) / box.width - sigEffXY.x, dy: (e.clientY - box.top) / box.height - sigEffXY.y };
  }
  function sigDragMove(e) {
    if (!sigDrag.current || !sigPageSize) return;
    const box = sigPreviewRef.current.getBoundingClientRect();
    const fw = sigW / sigPageSize.w, fh = sigH / sigPageSize.h;
    setSigXY({
      x: Math.min(Math.max(0, (e.clientX - box.left) / box.width - sigDrag.current.dx), 1 - fw),
      y: Math.min(Math.max(0, (e.clientY - box.top) / box.height - sigDrag.current.dy), 1 - fh),
    });
  }

  function setRes(blob, name, info) { setResult({ blob, name, info, url: URL.createObjectURL(blob) }); }
  async function saveDoc(doc, name, info) {
    const bytes = await doc.save({ useObjectStreams: true });
    setRes(pdfBlob(bytes), name, info || `${doc.getPageCount()} halaman · ${kb(bytes.length)}`);
    return bytes;
  }
  const move = (arr, i, d) => { const a = [...arr]; const j = i + d; if (j < 0 || j >= a.length) return arr; [a[i], a[j]] = [a[j], a[i]]; return a; };

  // gambar tanda tangan di canvas
  const drawing = useRef(false);
  function sigPoint(e) { const r = e.currentTarget.getBoundingClientRect(); return [(e.clientX - r.left) * e.currentTarget.width / r.width, (e.clientY - r.top) * e.currentTarget.height / r.height]; }
  function sigDown(e) { drawing.current = true; sigDrawn.current = true; e.currentTarget.setPointerCapture(e.pointerId); const [x, y] = sigPoint(e); const ctx = e.currentTarget.getContext("2d"); ctx.beginPath(); ctx.moveTo(x, y); }
  function sigMove(e) { if (!drawing.current) return; const [x, y] = sigPoint(e); const ctx = e.currentTarget.getContext("2d"); ctx.lineTo(x, y); ctx.stroke(); }
  function sigClear() { const c = sigCanvasRef.current; c.getContext("2d").clearRect(0, 0, c.width, c.height); sigDrawn.current = false; if (!sigFile) setSigImgUrl(""); }
  function sigSyncOverlay() { // sesudah gambar tangan: tampilkan di overlay preview
    if (sigFile || !sigCanvasRef.current) return;
    setSigAspect(220 / 640);
    setSigImgUrl(sigCanvasRef.current.toDataURL("image/png"));
  }

  async function run() {
    setErr(""); setMsg(""); setResult(null); setTextOut("");
    try {
      const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib");
      const load = async (f) => PDFDocument.load(await f.arrayBuffer());
      const needPdf = () => { if (!file) throw new Error("Pilih file PDF dulu ya."); };

      if (tool === "merge") {
        if (files.length < 2) throw new Error("Pilih minimal 2 PDF buat digabung (klik lagi buat nambah file).");
        setBusy("Menggabung PDF…");
        const out = await PDFDocument.create();
        for (const f of files) {
          setBusy(`Menyalin ${f.name}…`);
          const src = await load(f);
          (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
        }
        await saveDoc(out, "gabungan.pdf", `${files.length} file · ${out.getPageCount()} halaman`);
      }
      else if (tool === "split") {
        needPdf();
        const src = await load(file);
        if (splitMode === "rentang") {
          const idx = parsePages(range, src.getPageCount());
          setBusy("Memotong halaman…");
          const out = await PDFDocument.create();
          (await out.copyPages(src, idx)).forEach((p) => out.addPage(p));
          await saveDoc(out, base(file.name) + "-halaman-" + range.replace(/\s/g, "") + ".pdf");
        } else {
          setBusy("Memecah per halaman…");
          const JSZip = (await import("jszip")).default;
          const zip = new JSZip();
          for (let i = 0; i < src.getPageCount(); i++) {
            setBusy(`Halaman ${i + 1}/${src.getPageCount()}…`);
            const out = await PDFDocument.create();
            out.addPage((await out.copyPages(src, [i]))[0]);
            zip.file(`${base(file.name)}-halaman-${String(i + 1).padStart(3, "0")}.pdf`, await out.save());
          }
          const blob = await zip.generateAsync({ type: "blob" });
          setRes(blob, base(file.name) + "-per-halaman.zip", `${src.getPageCount()} PDF di dalam ZIP · ${kb(blob.size)}`);
        }
      }
      else if (tool === "organize" || tool === "remove" || tool === "extract") {
        needPdf();
        const src = await load(file);
        const n = src.getPageCount();
        let idx;
        if (tool === "organize") idx = order.length === n ? order : src.getPageIndices();
        else if (tool === "remove") { idx = src.getPageIndices().filter((i) => !selected[i]); if (!idx.length) throw new Error("Semua halaman dipilih buat dibuang — sisakan minimal 1."); if (idx.length === n) throw new Error("Pilih dulu halaman yang mau dibuang (klik thumbnail-nya)."); }
        else { idx = src.getPageIndices().filter((i) => selected[i]); if (!idx.length) throw new Error("Pilih dulu halaman yang mau diambil (klik thumbnail-nya)."); }
        setBusy("Menyusun halaman…");
        const out = await PDFDocument.create();
        (await out.copyPages(src, idx)).forEach((p) => out.addPage(p));
        const suffix = tool === "organize" ? "-urutan-baru" : tool === "remove" ? "-tanpa-halaman-pilihan" : "-ekstrak";
        await saveDoc(out, base(file.name) + suffix + ".pdf", `${n} → ${idx.length} halaman`);
      }
      else if (tool === "compress") {
        needPdf();
        if (compMode === "ringan") {
          setBusy("Mengompres (object streams)…");
          const doc = await load(file);
          const bytes = await doc.save({ useObjectStreams: true });
          setRes(pdfBlob(bytes), base(file.name) + "-kecil.pdf", `${kb(file.size)} → ${kb(bytes.length)}`);
          if (bytes.length >= file.size) setMsg("PDF ini udah rapat — mode ringan gak bisa lebih kecil. Coba mode seimbang atau gambar (render ulang).");
        } else if (compMode === "seimbang") {
          setBusy("Mengompres seimbang (teks tetap utuh)…");
          const { bytes, found, replaced } = await compressSeimbang(file, compQ, setBusy);
          const pct = Math.round((1 - bytes.length / file.size) * 100);
          setRes(pdfBlob(bytes), base(file.name) + "-kecil.pdf", `${kb(file.size)} → ${kb(bytes.length)} (${pct >= 0 ? "−" + pct : "+" + -pct}%) · teks tetap bisa diseleksi`);
          setMsg(replaced
            ? `${replaced} dari ${found} gambar JPEG besar di dalam PDF di-encode ulang kualitas ${compQ}%, metadata & anotasi dibuang. Teks tetap bisa diseleksi/dicari.`
            : found
              ? "Gambar JPEG di dalam PDF udah efisien di kualitas ini — yang dibuang cuma metadata/anotasi + perapihan struktur. Turunkan kualitas gambar atau pakai mode gambar buat lebih kecil."
              : "Gak ada gambar JPEG besar di PDF ini — yang bisa dilakukan cuma buang metadata/anotasi + rapikan struktur, jadi hematnya kecil. Mode gambar (render ulang) biasanya jauh lebih kecil tapi teks hilang.");
          if (bytes.length >= file.size) setMsg("Hasilnya gak lebih kecil dari aslinya — PDF ini udah efisien. Coba mode gambar dengan kualitas/skala rendah kalau ukuran mutlak harus turun (teks jadi gambar).");
        } else {
          setBusy("Render ulang halaman jadi JPEG…");
          const pdf = await openPdfJs(file);
          const out = await PDFDocument.create();
          for (let i = 1; i <= pdf.numPages; i++) {
            setBusy(`Halaman ${i}/${pdf.numPages}…`);
            const page = await pdf.getPage(i);
            const vp1 = page.getViewport({ scale: 1 });
            const c = await renderPage(pdf, i, +compScale);
            const jpg = await toBlob(c, "image/jpeg", compQ / 100);
            const img = await out.embedJpg(await jpg.arrayBuffer());
            out.addPage([vp1.width, vp1.height]).drawImage(img, { x: 0, y: 0, width: vp1.width, height: vp1.height });
          }
          const bytes = await out.save({ useObjectStreams: true });
          const pct = Math.round((1 - bytes.length / file.size) * 100);
          setRes(pdfBlob(bytes), base(file.name) + "-kecil.pdf", `${kb(file.size)} → ${kb(bytes.length)} (${pct >= 0 ? "−" + pct : "+" + -pct}%)`);
          setMsg("Mode gambar: halaman jadi foto JPEG — teks gak bisa diseleksi/dicari lagi, tapi biasanya jauh lebih kecil. Turunkan kualitas/skala kalau masih kegedean.");
          if (bytes.length >= file.size) setMsg("Hasilnya malah lebih besar dari aslinya — PDF asli lu udah efisien. Coba kualitas/skala lebih rendah.");
        }
      }
      else if (tool === "img2pdf") {
        if (!files.length) throw new Error("Pilih gambar dulu ya (bisa banyak).");
        setBusy("Menyusun PDF dari gambar…");
        const out = await PDFDocument.create();
        const SIZES = { a4: [595.28, 841.89], letter: [612, 792] };
        for (const f of files) {
          setBusy(`Memproses ${f.name}…`);
          let img;
          if (/png$/i.test(f.type) || /\.png$/i.test(f.name)) img = await out.embedPng(await f.arrayBuffer());
          else if (/jpe?g$/i.test(f.type) || /\.jpe?g$/i.test(f.name)) img = await out.embedJpg(await f.arrayBuffer());
          else { // webp/gif/bmp/dll -> JPEG lewat canvas
            const url = URL.createObjectURL(f);
            const el = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(`Gambar ${f.name} gak bisa dibaca browser.`)); i.src = url; });
            const c = document.createElement("canvas"); c.width = el.naturalWidth; c.height = el.naturalHeight;
            const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(el, 0, 0);
            img = await out.embedJpg(await (await toBlob(c, "image/jpeg", 0.92)).arrayBuffer());
            URL.revokeObjectURL(url);
          }
          if (pageSize === "asli") {
            const m = +margin;
            out.addPage([img.width + m * 2, img.height + m * 2]).drawImage(img, { x: m, y: m, width: img.width, height: img.height });
          } else {
            let [W, H] = SIZES[pageSize];
            if (img.width > img.height) [W, H] = [H, W]; // landscape otomatis
            const m = +margin, s = Math.min((W - m * 2) / img.width, (H - m * 2) / img.height);
            const w = img.width * s, h = img.height * s;
            out.addPage([W, H]).drawImage(img, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h });
          }
        }
        await saveDoc(out, "gambar-jadi-pdf.pdf", `${files.length} gambar · ${out.getPageCount()} halaman`);
      }
      else if (tool === "pdf2img") {
        needPdf();
        setBusy("Render halaman jadi gambar…");
        const pdf = await openPdfJs(file);
        const ext = imgFmt === "image/png" ? "png" : "jpg";
        const items = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          setBusy(`Halaman ${i}/${pdf.numPages}…`);
          const c = await renderPage(pdf, i, +imgScale);
          items.push({ blob: await toBlob(c, imgFmt, 0.92), name: `${base(file.name)}-halaman-${String(i).padStart(3, "0")}.${ext}` });
        }
        if (items.length === 1) setRes(items[0].blob, items[0].name, kb(items[0].blob.size));
        else if (imgOut === "satuan") {
          for (const it of items) { dl(it.blob, it.name); await new Promise((r) => setTimeout(r, 350)); }
          setMsg(`${items.length} gambar di-download satu-satu. Kalau browser nanya izin download banyak file, izinkan ya.`);
        } else {
          const JSZip = (await import("jszip")).default;
          const zip = new JSZip();
          items.forEach((it) => zip.file(it.name, it.blob));
          const blob = await zip.generateAsync({ type: "blob" });
          setRes(blob, base(file.name) + "-gambar.zip", `${items.length} gambar ${ext.toUpperCase()} · ${kb(blob.size)}`);
        }
      }
      else if (tool === "text" || tool === "word") {
        needPdf();
        const pages = await extractStructured(file, setBusy);
        const full = blocksToText(pages);
        setTextOut(full);
        const nHead = pages.flat().filter((b) => b.type !== "p").length;
        const nPara = pages.flat().filter((b) => b.type === "p").length;
        if (!pages.some((p) => p.length)) setMsg("Gak ada teks yang bisa diambil — PDF ini kemungkinan hasil scan/gambar. Butuh OCR (belum ada di sini).");
        if (tool === "text") {
          const blob = new Blob([full], { type: "text/plain;charset=utf-8" });
          setRes(blob, base(file.name) + ".txt", `${pages.length} halaman · ${nPara} paragraf · ${kb(blob.size)}`);
        } else {
          setBusy("Menyusun .docx…");
          const JSZip = (await import("jszip")).default;
          const zip = new JSZip();
          zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`);
          zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
          zip.file("word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
          zip.file("word/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">`
            + `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="160" w:line="360" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:style>`
            + `<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/><w:color w:val="101014"/></w:rPr></w:style>`
            + `<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="101014"/></w:rPr></w:style>`
            + `</w:styles>`);
          const paras = pages.map((blocks, pi) =>
            blocks.map((b) => {
              const style = b.type === "h1" ? "Heading1" : b.type === "h2" ? "Heading2" : null;
              return `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}<w:r><w:t xml:space="preserve">${escXml(b.text)}</w:t></w:r></w:p>`;
            }).join("") +
            (pi < pages.length - 1 ? `<w:p><w:r><w:br w:type="page"/></w:r></w:p>` : "")
          ).join("");
          zip.file("word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paras}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`);
          const blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
          setRes(blob, base(file.name) + ".docx", `${pages.length} halaman · ${nHead} heading · ${nPara} paragraf · ${kb(blob.size)} (gambar/tabel gak ikut)`);
        }
      }
      else if (tool === "sign") {
        needPdf();
        let sigBytes, sigIsPng = true;
        if (sigFile) {
          if (/png$/i.test(sigFile.type) || /\.png$/i.test(sigFile.name)) sigBytes = await sigFile.arrayBuffer();
          else if (/jpe?g$/i.test(sigFile.type) || /\.jpe?g$/i.test(sigFile.name)) { sigBytes = await sigFile.arrayBuffer(); sigIsPng = false; }
          else throw new Error("Gambar tanda tangan harus PNG atau JPG.");
        } else if (sigDrawn.current && sigCanvasRef.current) {
          sigBytes = await (await toBlob(sigCanvasRef.current, "image/png")).arrayBuffer();
        } else throw new Error("Gambar tanda tangan dulu di kotak, atau upload gambar tanda tangan.");
        setBusy("Menempel tanda tangan…");
        const doc = await load(file);
        const n = doc.getPageCount();
        const pno = Math.min(Math.max(1, +sigPage || 1), n);
        const page = doc.getPage(pno - 1);
        const img = sigIsPng ? await doc.embedPng(sigBytes) : await doc.embedJpg(sigBytes);
        const w = +sigW, h = w * img.height / img.width;
        const { width: W, height: H } = page.getSize();
        const m = 36;
        // posisi bebas dari drag preview menang; preset jadi fallback.
        // sigXY = pojok kiri-atas fraksi halaman (origin atas) -> PDF origin bawah.
        const pos = sigXY
          ? [sigXY.x * W, H - sigXY.y * H - h]
          : {
            "kanan-bawah": [W - m - w, m], "kiri-bawah": [m, m], "tengah-bawah": [(W - w) / 2, m],
            "kanan-atas": [W - m - w, H - m - h], "kiri-atas": [m, H - m - h], "tengah": [(W - w) / 2, (H - h) / 2],
          }[sigPos];
        page.drawImage(img, { x: pos[0], y: pos[1], width: w, height: h });
        await saveDoc(doc, base(file.name) + "-ditandatangani.pdf", `tanda tangan di halaman ${pno}/${n}`);
        setMsg("Ini tanda tangan visual (gambar ditempel), bukan tanda tangan digital tersertifikasi.");
      }
      else if (tool === "rotate") {
        needPdf();
        setBusy("Memutar halaman…");
        const doc = await load(file);
        const idx = rotScope === "semua" ? doc.getPageIndices() : parsePages(rotPages, doc.getPageCount());
        idx.forEach((i) => {
          const p = doc.getPage(i);
          p.setRotation(degrees((p.getRotation().angle + +rotAngle) % 360));
        });
        await saveDoc(doc, base(file.name) + "-diputar.pdf", `${idx.length} halaman diputar ${rotAngle}°`);
      }
      else if (tool === "pagenum") {
        needPdf();
        setBusy("Menambah nomor halaman…");
        const doc = await load(file);
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const n = doc.getPageCount();
        doc.getPages().forEach((page, i) => {
          if (pnSkipFirst && i === 0) return;
          const num = +pnStart + i - (pnSkipFirst ? 1 : 0);
          const total = +pnStart + n - 1 - (pnSkipFirst ? 1 : 0);
          const label = pnFmt === "angka" ? String(num) : pnFmt === "halaman" ? `Halaman ${num}` : `Halaman ${num} dari ${total}`;
          const size = 11, tw = font.widthOfTextAtSize(label, size);
          const { width: W, height: H } = page.getSize();
          const x = pnPos.endsWith("kiri") ? 36 : pnPos.endsWith("kanan") ? W - 36 - tw : (W - tw) / 2;
          const y = pnPos.startsWith("atas") ? H - 30 : 24;
          page.drawText(label, { x, y, size, font, color: rgb(0.25, 0.25, 0.28) });
        });
        await saveDoc(doc, base(file.name) + "-nomor-halaman.pdf");
      }
      else if (tool === "watermark") {
        needPdf();
        if (!wmText.trim()) throw new Error("Isi teks watermark dulu.");
        setBusy("Menambah watermark…");
        const doc = await load(file);
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        const [r, g, b] = hexRgb(wmColor);
        doc.getPages().forEach((page) => {
          const { width: W, height: H } = page.getSize();
          const size = +wmSize, tw = font.widthOfTextAtSize(wmText, size);
          // titik awal digeser supaya teks (yang diputar dari titik awalnya) tetap di tengah
          const ang = wmDiagonal ? Math.PI / 4 : 0;
          const x = W / 2 - (tw / 2) * Math.cos(ang) + (size / 2) * Math.sin(ang);
          const y = H / 2 - (tw / 2) * Math.sin(ang) - (size / 2) * Math.cos(ang);
          page.drawText(wmText, { x, y, size, font, color: rgb(r, g, b), opacity: wmOpacity / 100, rotate: degrees(wmDiagonal ? 45 : 0) });
        });
        await saveDoc(doc, base(file.name) + "-watermark.pdf");
      }
      else if (tool === "protect") {
        needPdf();
        if (!pw) throw new Error("Isi password dulu.");
        if (pw !== pw2) throw new Error("Password dan ulangannya gak sama.");
        setBusy("Mengunci PDF…");
        const { PDFDocument: CantooDoc } = await import("@cantoo/pdf-lib");
        const doc = await CantooDoc.load(await file.arrayBuffer());
        doc.encrypt({
          userPassword: pw,
          ownerPassword: pwOwner || pw,
          algorithm: algo,
          permissions: { printing: permPrint ? "highResolution" : false, copying: permCopy, modifying: permModify, annotating: permModify, fillingForms: true, contentAccessibility: true, documentAssembly: permModify },
        });
        const bytes = await doc.save();
        setRes(pdfBlob(bytes), base(file.name) + "-terkunci.pdf", `${algo} · ${kb(bytes.length)}`);
        setMsg(pwOwner && pwOwner !== pw
          ? "Password buka & password pemilik beda — izin (print/copy/edit) berlaku buat yang buka pakai password buka. Jangan sampai lupa, gak bisa dipulihkan."
          : "Jangan sampai lupa password-nya — gak bisa dipulihkan. (Izin print/copy/edit baru efektif kalau password pemilik diisi beda.)");
      }
      else if (tool === "unlock") {
        needPdf();
        if (!pw) throw new Error("Isi password PDF-nya dulu.");
        setBusy("Membuka kunci PDF…");
        const { PDFDocument: CantooDoc } = await import("@cantoo/pdf-lib");
        let src;
        try { src = await CantooDoc.load(await file.arrayBuffer(), { password: pw }); }
        catch (e) {
          if (/password incorrect/i.test(e.message)) throw new Error("Password salah. Cek lagi huruf besar/kecilnya.");
          if (/encrypted/i.test(e.message)) throw new Error("PDF ini terkunci tapi password-nya gak diterima. Pastikan password-nya benar.");
          throw e;
        }
        // save() biasa tetap mempertahankan enkripsi -> salin halaman ke dokumen baru
        const out = await CantooDoc.create();
        (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
        const bytes = await out.save({ useObjectStreams: true });
        setRes(pdfBlob(bytes), base(file.name) + "-terbuka.pdf", `${out.getPageCount()} halaman · ${kb(bytes.length)} · tanpa password`);
        setMsg("Kunci dibuka. Catatan: bookmark, metadata, dan isian form mungkin gak ikut tersalin — isi halamannya utuh.");
      }
    } catch (e) { setErr(friendly(e)); }
    setBusy("");
  }

  const cur = TOOLS.find((t) => t[0] === tool);
  const showThumbs = THUMB_TOOLS.includes(tool) && thumbs.length > 0;
  return (
    <Shell>
      <p className="eyebrow">Apps <span>/ PDF</span></p>
      <section className="sec">
        <h1>PDF <em>tools.</em></h1>
        <p className="lead">16 alat PDF, semua diproses di browser lu — file gak di-upload ke mana-mana, password juga gak.</p>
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
            <b>{tool === "merge" ? "Pilih PDF (bisa berkali-kali buat nambah)" : isImgTool ? "Pilih gambar (bisa berkali-kali buat nambah)" : "Pilih / jatuhkan PDF di sini"}</b>
            <span>{file
              ? MULTI.includes(tool) ? `${files.length} file dipilih` : `${file.name} · ${kb(file.size)}${pageCount ? ` · ${pageCount} halaman` : ""}`
              : isImgTool ? "JPG, PNG, WEBP, GIF, BMP — diproses lokal" : "File PDF — diproses lokal, gak di-upload"}</span>
          </div>
          <input ref={fileRef} type="file" accept={isImgTool ? "image/*" : "application/pdf,.pdf"} multiple={MULTI.includes(tool)} hidden
            onChange={(e) => { pick(e.target.files); e.target.value = ""; }} data-testid="file-input" />

          {MULTI.includes(tool) && files.length > 0 && (
            <ol className="filelist">
              {files.map((f, i) => (
                <li key={i}>
                  <span className="mono small">{String(i + 1).padStart(2, "0")}</span>
                  <span className="fname">{f.name} <em>{kb(f.size)}</em></span>
                  <button className="mini" onClick={() => setFiles((f) => move(f, i, -1))} disabled={i === 0} aria-label="Geser naik">↑</button>
                  <button className="mini" onClick={() => setFiles((f) => move(f, i, 1))} disabled={i === files.length - 1} aria-label="Geser turun">↓</button>
                  <button className="mini" onClick={() => setFiles((f) => f.filter((_, j) => j !== i))} aria-label="Hapus dari daftar">✕</button>
                </li>
              ))}
            </ol>
          )}

          {thumb1 && !MULTI.includes(tool) && !showThumbs && tool !== "sign" && <img className="preview" src={thumb1} alt="Halaman pertama" />}

          {showThumbs && (
            <>
              <p className="hint">{tool === "organize" ? "Geser urutan pakai tombol ← → di tiap halaman." : tool === "remove" ? "Klik halaman yang mau DIBUANG (jadi merah)." : "Klik halaman yang mau DIAMBIL (jadi biru)."}</p>
              <div className="thumbs">
                {(tool === "organize" ? order : thumbs.map((_, i) => i)).map((pageIdx, pos) => (
                  <div key={pageIdx} className={"thumb" + (tool !== "organize" && selected[pageIdx] ? (tool === "remove" ? " del" : " pick") : "")}
                    onClick={() => { if (tool !== "organize") setSelected((prev) => { const s = [...prev]; s[pageIdx] = !s[pageIdx]; return s; }); }}>
                    {thumbs[pageIdx] ? <img src={thumbs[pageIdx]} alt={`Halaman ${pageIdx + 1}`} /> : <span className="mono small">tanpa thumbnail</span>}
                    <span className="mono small">Hal. {pageIdx + 1}{tool === "organize" ? ` · urutan ${pos + 1}` : selected[pageIdx] ? (tool === "remove" ? " · dibuang" : " · diambil") : ""}</span>
                    {tool === "organize" && (
                      <span className="thumbbtns">
                        <button className="mini" onClick={() => setOrder((o) => move(o, pos, -1))} disabled={pos === 0} aria-label="Geser ke depan">←</button>
                        <button className="mini" onClick={() => setOrder((o) => move(o, pos, 1))} disabled={pos === order.length - 1} aria-label="Geser ke belakang">→</button>
                      </span>
                    )}
                  </div>
                ))}
              </div>
              {tool === "organize" && <button className="btn line" onClick={() => setOrder(Array.from({ length: pageCount }, (_, i) => i))}>Reset urutan</button>}
              {tool !== "organize" && <div className="row">
                <button className="btn line" onClick={() => setSelected(Array(pageCount).fill(true))}>Pilih semua</button>
                <button className="btn line" onClick={() => setSelected(Array(pageCount).fill(false))}>Batalkan semua</button>
              </div>}
            </>
          )}

          <div className="controls">
            {tool === "split" && <div className="row">
              <label className="ctl">Mode<select value={splitMode} onChange={(e) => setSplitMode(e.target.value)}>
                <option value="perhalaman">Per halaman → ZIP</option><option value="rentang">Rentang halaman → 1 PDF</option></select></label>
              {splitMode === "rentang" && <label className="ctl grow">Halaman (cth 1-3, 5)<input value={range} onChange={(e) => setRange(e.target.value)} placeholder="1-3, 5" /></label>}
            </div>}
            {tool === "compress" && <>
              <div className="row">
                <label className="ctl">Mode<select value={compMode} onChange={(e) => setCompMode(e.target.value)} data-testid="comp-mode">
                  <option value="ringan">Ringan — rapikan struktur, teks utuh (hemat kecil)</option>
                  <option value="seimbang">Seimbang — kompres gambar di dalam PDF, teks utuh (disarankan)</option>
                  <option value="gambar">Gambar — render ulang JPEG, paling kecil (teks hilang)</option></select></label>
                {compMode !== "ringan" && <label className="ctl">Kualitas gambar <b>{compQ}%</b><input type="range" min="20" max="95" value={compQ} onChange={(e) => setCompQ(+e.target.value)} /></label>}
                {compMode === "gambar" && <label className="ctl">Skala render<select value={compScale} onChange={(e) => setCompScale(e.target.value)}>
                  <option value="1">1× (72dpi, terkecil)</option><option value="1.5">1,5× (108dpi)</option><option value="2">2× (144dpi, tajam)</option></select></label>}
              </div>
              <p className="hint">{compMode === "gambar"
                ? "Halaman difoto ulang jadi JPEG: ukuran turun banyak, tapi teks gak bisa diseleksi/dicari lagi."
                : compMode === "seimbang"
                  ? "Gambar JPEG besar di dalam PDF di-encode ulang kualitas lebih rendah + metadata/anotasi dibuang. Teks tetap bisa diseleksi. PDF yang isinya teks doang hematnya kecil — itu jujur, bukan rusak."
                  : "Cuma merapikan struktur file — aman buat teks, tapi penghematannya kecil."}</p>
            </>}
            {tool === "img2pdf" && <div className="row">
              <label className="ctl">Ukuran halaman<select value={pageSize} onChange={(e) => setPageSize(e.target.value)}>
                <option value="a4">A4</option><option value="letter">Letter</option><option value="asli">Ukuran asli gambar</option></select></label>
              <label className="ctl">Margin<select value={margin} onChange={(e) => setMargin(+e.target.value)}>
                <option value="0">Tanpa margin</option><option value="24">Kecil</option><option value="36">Sedang</option><option value="72">Besar</option></select></label>
              <p className="hint">Gambar landscape otomatis jadi halaman landscape. Urutan halaman = urutan daftar di atas.</p>
            </div>}
            {tool === "pdf2img" && <div className="row">
              <label className="ctl">Format<select value={imgFmt} onChange={(e) => setImgFmt(e.target.value)}>
                <option value="image/png">PNG (tajam)</option><option value="image/jpeg">JPG (kecil)</option></select></label>
              <label className="ctl">Skala<select value={imgScale} onChange={(e) => setImgScale(e.target.value)}>
                <option value="1">1× (72dpi)</option><option value="1.5">1,5×</option><option value="2">2× (144dpi)</option><option value="3">3× (216dpi)</option></select></label>
              <label className="ctl">Hasil<select value={imgOut} onChange={(e) => setImgOut(e.target.value)}>
                <option value="zip">Satu file ZIP</option><option value="satuan">Download satuan</option></select></label>
            </div>}
            {tool === "text" && <p className="hint">Teks diambil apa adanya dari PDF. PDF hasil scan (gambar) gak punya teks — itu butuh OCR.</p>}
            {tool === "word" && <p className="hint">Hasil .docx berisi teks per halaman: baris digabung jadi paragraf, judul besar jadi Heading 1/2 Word. Preview teksnya tampil di bawah sebelum download. Gambar, tabel, dan layout asli gak ikut — ini buat ngambil isinya, bukan fotokopi.</p>}
            {tool === "sign" && <>
              <p className="hint">Gambar tanda tangan di kotak ini (jari/mouse), atau upload gambar tanda tangan (PNG transparan paling bagus).</p>
              <canvas ref={sigCanvasRef} className="sigpad" width={640} height={220}
                onPointerDown={sigDown} onPointerMove={sigMove}
                onPointerUp={() => { drawing.current = false; sigSyncOverlay(); }}
                onPointerLeave={() => { if (drawing.current) { drawing.current = false; sigSyncOverlay(); } }} />
              <div className="row">
                <button className="btn line" onClick={sigClear}>Hapus gambar</button>
                <button className="btn line" onClick={() => sigFileRef.current.click()}>{sigFile ? "Ganti upload: " + sigFile.name : "Upload tanda tangan (PNG/JPG)"}</button>
                {sigFile && <button className="btn line" onClick={() => { setSigFile(null); setSigImgUrl(""); }}>Pakai gambar tangan aja</button>}
                <input ref={sigFileRef} type="file" accept="image/png,image/jpeg" hidden onChange={(e) => setSigFile(e.target.files[0] || null)} data-testid="sig-input" />
              </div>
              <div className="row">
                <label className="ctl">Halaman ke-<input type="number" min="1" max={pageCount || undefined} value={sigPage} onChange={(e) => setSigPage(e.target.value)} /></label>
                <label className="ctl">Lebar <b>{sigW}pt</b><input type="range" min="60" max="320" value={sigW} onChange={(e) => setSigW(+e.target.value)} /></label>
              </div>
              {file && sigPageImg && sigPageSize && <>
                <p className="hint">Geser (drag) tanda tangan di preview halaman ini ke posisi bebas, atau pakai tombol posisi cepat:</p>
                <div className="row">
                  {[["kiri-atas", "Kiri atas"], ["kanan-atas", "Kanan atas"], ["tengah", "Tengah"], ["kiri-bawah", "Kiri bawah"], ["tengah-bawah", "Tengah bawah"], ["kanan-bawah", "Kanan bawah"]].map(([id, label]) => (
                    <button key={id} className="btn line" data-preset={id} onClick={() => applyPreset(id)}>{label}</button>
                  ))}
                </div>
                <div className="sigpreview" ref={sigPreviewRef} data-testid="sign-preview"
                  style={{ aspectRatio: `${sigPageSize.w} / ${sigPageSize.h}` }}>
                  <img src={sigPageImg} alt={`Preview halaman ${sigPage}`} draggable={false} />
                  <div className="sigoverlay" data-testid="sign-overlay"
                    style={{
                      left: `${sigEffXY.x * 100}%`, top: `${sigEffXY.y * 100}%`,
                      width: `${sigW / sigPageSize.w * 100}%`, aspectRatio: `1 / ${sigAspect}`,
                    }}
                    onPointerDown={sigDragDown} onPointerMove={sigDragMove}
                    onPointerUp={() => sigDrag.current = null} onPointerCancel={() => sigDrag.current = null}>
                    {sigImgUrl
                      ? <img src={sigImgUrl} alt="Tanda tangan" draggable={false} />
                      : <span>✍ tanda tangan<br />(gambar/upload dulu)</span>}
                  </div>
                </div>
              </>}
              {file && !sigPageImg && <p className="hint">Memuat preview halaman buat atur posisi…</p>}
            </>}
            {tool === "rotate" && <div className="row">
              <label className="ctl">Putar<select value={rotAngle} onChange={(e) => setRotAngle(e.target.value)}>
                <option value="90">90° searah jarum jam</option><option value="180">180°</option><option value="270">270° (90° berlawanan)</option></select></label>
              <label className="ctl">Halaman<select value={rotScope} onChange={(e) => setRotScope(e.target.value)}>
                <option value="semua">Semua halaman</option><option value="tertentu">Halaman tertentu</option></select></label>
              {rotScope === "tertentu" && <label className="ctl grow">Halaman (cth 2, 4-6)<input value={rotPages} onChange={(e) => setRotPages(e.target.value)} placeholder="2, 4-6" /></label>}
            </div>}
            {tool === "pagenum" && <div className="row">
              <label className="ctl">Posisi<select value={pnPos} onChange={(e) => setPnPos(e.target.value)}>
                <option value="bawah-tengah">Bawah tengah</option><option value="bawah-kanan">Bawah kanan</option>
                <option value="bawah-kiri">Bawah kiri</option><option value="atas-tengah">Atas tengah</option>
                <option value="atas-kanan">Atas kanan</option><option value="atas-kiri">Atas kiri</option></select></label>
              <label className="ctl">Format<select value={pnFmt} onChange={(e) => setPnFmt(e.target.value)}>
                <option value="angka">1</option><option value="halaman">Halaman 1</option><option value="halaman-dari">Halaman 1 dari N</option></select></label>
              <label className="ctl">Mulai dari<input type="number" min="0" value={pnStart} onChange={(e) => setPnStart(e.target.value)} /></label>
              <label className="ctl check"><input type="checkbox" checked={pnSkipFirst} onChange={(e) => setPnSkipFirst(e.target.checked)} /> Lewati halaman pertama (sampul)</label>
            </div>}
            {tool === "watermark" && <div className="row">
              <label className="ctl grow">Teks watermark<input value={wmText} onChange={(e) => setWmText(e.target.value)} placeholder="cth: RAHASIA / DRAFT / nama lu" /></label>
              <label className="ctl">Transparansi <b>{wmOpacity}%</b><input type="range" min="5" max="80" value={wmOpacity} onChange={(e) => setWmOpacity(+e.target.value)} /></label>
              <label className="ctl">Ukuran <b>{wmSize}pt</b><input type="range" min="20" max="140" value={wmSize} onChange={(e) => setWmSize(+e.target.value)} /></label>
              <label className="ctl">Warna<input type="color" value={wmColor} onChange={(e) => setWmColor(e.target.value)} /></label>
              <label className="ctl check"><input type="checkbox" checked={wmDiagonal} onChange={(e) => setWmDiagonal(e.target.checked)} /> Diagonal 45°</label>
            </div>}
            {tool === "protect" && <>
              <div className="row">
                <label className="ctl grow">Password buat buka PDF<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></label>
                <label className="ctl grow">Ulangi password<input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" /></label>
              </div>
              <div className="row">
                <label className="ctl grow">Password pemilik (opsional, buat ngatur izin)<input type="password" value={pwOwner} onChange={(e) => setPwOwner(e.target.value)} autoComplete="new-password" placeholder="kosong = sama dgn password buka" /></label>
                <label className="ctl">Enkripsi<select value={algo} onChange={(e) => setAlgo(e.target.value)}>
                  <option value="AES-256">AES-256 (paling kuat)</option><option value="AES-128">AES-128 (viewer lama)</option></select></label>
              </div>
              <div className="row">
                <label className="ctl check"><input type="checkbox" checked={permPrint} onChange={(e) => setPermPrint(e.target.checked)} /> Boleh print</label>
                <label className="ctl check"><input type="checkbox" checked={permCopy} onChange={(e) => setPermCopy(e.target.checked)} /> Boleh copy teks</label>
                <label className="ctl check"><input type="checkbox" checked={permModify} onChange={(e) => setPermModify(e.target.checked)} /> Boleh edit</label>
              </div>
              <p className="hint">Izin di atas berlaku buat orang yang buka pakai password buka — efektif kalau password pemilik diisi beda. Password gak dikirim ke mana-mana, semua di browser.</p>
            </>}
            {tool === "unlock" && <>
              <div className="row">
                <label className="ctl grow">Password PDF ini<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></label>
              </div>
              <p className="hint">Hanya buat PDF yang password-nya lu tahu. Ini bukan alat nebak/bobol password — password salah ya gagal.</p>
            </>}
          </div>

          {busy && <p className="status">{busy}</p>}
          {err && <p className="err">{err}</p>}
          {msg && <p className="okmsg">{msg}</p>}

          <button className="btn blue big" onClick={run} disabled={!!busy} data-testid="run-btn">
            {busy ? "Lagi proses…" : "Proses Sekarang"}
          </button>

          {textOut && <textarea className="textout" readOnly value={textOut} rows={14} />}

          {result && <div className="result">
            <p className="mono small">Hasil · {result.info}</p>
            {result.blob.type === "application/pdf" && <iframe className="pdfview" src={result.url} title="Preview hasil PDF" />}
            {result.blob.type.startsWith("image/") && <img src={result.url} alt="Hasil" />}
            <button className="btn big" onClick={() => dl(result.blob, result.name)} data-testid="download-btn">⬇ Download {result.name}</button>
          </div>}
        </div>
      </section>
      <style jsx>{`
        .tools{grid-template-columns:repeat(4,1fr)}
        .tools .cell h3{font-size:19px}.tools .cell p{font-size:13px}
        .panel{border:1px solid var(--line);margin-top:36px;padding:28px;background:color-mix(in srgb,var(--bg) 60%,#fff)}
        main[data-dark="1"] .panel{background:rgba(255,255,255,.03)}
        .panel h2{font-family:Archivo,sans-serif;font-size:clamp(28px,4vw,42px);font-weight:800;margin:0 0 20px}
        .drop{border:2px dashed var(--line);padding:34px 20px;text-align:center;cursor:pointer;display:flex;flex-direction:column;gap:8px}
        .drop b{font-family:Archivo,sans-serif;font-size:20px}.drop span{color:var(--mut);font-size:14px;word-break:break-all}
        .preview{max-width:100%;max-height:420px;display:block;margin:20px auto;border:1px solid var(--line)}
        .filelist{list-style:none;margin:18px 0 0;padding:0;border:1px solid var(--line)}
        .filelist li{display:flex;align-items:center;gap:12px;padding:10px 14px;border-bottom:1px solid var(--line)}
        .filelist li:last-child{border-bottom:0}
        .fname{flex:1;word-break:break-all;font-size:15px}.fname em{color:var(--mut);font-style:normal;font-size:13px}
        .mini{min-width:40px;min-height:40px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer;font-size:16px}
        .mini:disabled{opacity:.35;cursor:not-allowed}
        .thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:14px;margin:18px 0}
        .thumb{border:1px solid var(--line);padding:10px;display:flex;flex-direction:column;gap:8px;cursor:pointer;background:var(--bg)}
        .thumb img{width:100%;display:block;border:1px solid var(--line)}
        .thumb.pick{outline:3px solid var(--blue);outline-offset:-3px}
        .thumb.del{outline:3px solid #c92a2a;outline-offset:-3px;opacity:.65}
        .thumbbtns{display:flex;gap:8px}.thumbbtns .mini{flex:1}
        .sigpad{width:100%;height:180px;border:2px dashed var(--line);background:#fff;touch-action:none;cursor:crosshair;display:block}
        .sigpreview{position:relative;width:100%;max-width:560px;margin:16px auto;border:1px solid var(--line);background:#fff;overflow:hidden}
        .sigpreview>img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
        .sigoverlay{position:absolute;border:2px dashed var(--blue);background:rgba(11,130,255,.08);cursor:grab;touch-action:none;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--blue);font-size:12px;line-height:1.4;user-select:none}
        .sigoverlay:active{cursor:grabbing}
        .sigoverlay img{width:100%;height:100%;object-fit:contain;pointer-events:none;display:block}
        .controls{margin:22px 0;display:flex;flex-direction:column;gap:14px}
        .row{display:flex;gap:14px;flex-wrap:wrap;align-items:end}
        .ctl{display:flex;flex-direction:column;gap:7px;font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--mut)}
        .ctl.grow{flex:1;min-width:180px}
        .ctl.check{flex-direction:row;align-items:center;gap:9px;min-height:46px;cursor:pointer}
        .ctl.check input{width:20px;height:20px;accent-color:var(--blue)}
        .ctl input,.ctl select{font:inherit;font-size:15px;letter-spacing:0;text-transform:none;color:var(--ink);background:var(--bg);border:1px solid var(--line);padding:11px 12px;min-height:46px}
        .ctl input[type=range]{padding:0;accent-color:var(--blue);min-width:170px}
        .ctl input[type=color]{padding:4px;width:64px}
        .hint{color:var(--mut);line-height:1.55;margin:14px 0 0;max-width:680px}
        .big{width:100%;min-height:58px}
        .status{font-family:"Geist Mono",monospace;font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:var(--blue)}
        .err{color:#c92a2a;line-height:1.55}.okmsg{color:#2b8a3e;line-height:1.55}
        .small{font-size:11px;color:var(--mut)}
        .textout{width:100%;margin-top:24px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:16px;font:14px/1.6 ui-monospace,monospace;resize:vertical}
        .result{margin-top:28px;border-top:1px solid var(--line);padding-top:22px;display:flex;flex-direction:column;gap:16px}
        .result img{max-width:100%;max-height:520px;object-fit:contain;margin:0 auto;border:1px solid var(--line)}
        .pdfview{width:100%;height:460px;border:1px solid var(--line);background:#fff}
        @media(max-width:900px){.tools{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:600px){.tools{grid-template-columns:1fr 1fr}.panel{padding:18px}.tools .cell{padding:16px}.pdfview{height:340px}}
      `}</style>
    </Shell>
  );
}
