"use client";
import Shell from "./shell";

const CATS = [
  { n: "01", acc: "#1659c4", name: "Image", desc: "Editor, hapus background, pas foto, compress, convert, crop lingkaran, gabung gambar, metadata — 10 alat, semua di browser.", href: "/apps/image", tag: "● Live · 10 alat" },
  { n: "02", acc: "#e8590c", name: "PDF", desc: "Merge, split, compress, tanda tangan, watermark, kunci password — 16 alat PDF lengkap.", href: "/apps/pdf", tag: "● Live · 16 alat" },
  { n: "03", acc: "#0ca678", name: "ZIP", desc: "Bikin arsip .zip dan ekstrak isinya, tanpa install aplikasi.", href: "/apps/zip", tag: "● Live · 2 alat" },
  { n: "04", acc: "#d6336c", name: "Video", desc: "Ambil audio dari video jadi MP3, langsung dari browser.", href: "/apps/video", tag: "● Live · 1 alat" },
  { n: "05", acc: "#7048e8", name: "Others", desc: "Barcode generator, password generator, dan pengambil palet warna dari gambar.", href: "/apps/others", tag: "● Live · 3 alat" },
];

export default function Apps() {
  return (
    <Shell>
      <p className="eyebrow">Apps <span>/ Alat di browser</span></p>
      <section className="sec">
        <h1>Alat gabut,<br /><em>kepakai beneran.</em></h1>
        <p className="lead">Semua alat jalan 100% di browser lu. File gak pernah di-upload ke server — tutup tab-nya, beres. Gratis, tanpa daftar.</p>
        <div className="grid">
          {CATS.map((c) => c.href ? (
            <a key={c.n} className="cell" href={c.href} style={{ "--acc": c.acc }}>
              <span className="n">{c.n}</span><h3>{c.name}</h3><p>{c.desc}</p><span className="tag">{c.tag}</span>
            </a>
          ) : (
            <div key={c.n} className="cell soon" style={{ "--acc": c.acc }} aria-disabled="true">
              <span className="n">{c.n}</span><h3>{c.name}</h3><p>{c.desc}</p><span className="tag">{c.tag}</span>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}
