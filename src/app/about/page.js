"use client";
import { useState } from "react";
import { PROJECTS } from "../../lib/projects";

export default function About() {
  const [color, setColor] = useState(false);
  return (
    <main className="ab">
      <style>{`
        .ab{--bg:#f2f1ee;--ink:#101014;--mut:rgba(16,16,20,.62);--line:rgba(16,16,20,.16);--blue:#1659c4;background:var(--bg);color:var(--ink);font-family:Inter,system-ui,sans-serif;min-height:100vh}
        html[data-theme="dark"] .ab{--bg:#121316;--ink:#f2f1ee;--mut:rgba(242,241,238,.62);--line:rgba(242,241,238,.18);--blue:#74aaff}
        .ab a{color:inherit}
        .ab-head{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(20px,5vw,64px);border-bottom:1px solid var(--line)}
        .ab-mono{font-family:"Geist Mono",monospace;font-size:11px;letter-spacing:.16em;text-transform:uppercase}
        .ab-wrap{max-width:1080px;margin:0 auto;padding:clamp(40px,7vw,80px) clamp(20px,5vw,64px) 72px;
          background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);
          background-size:72px 72px;background-position:center top}
        .ab-top{display:grid;grid-template-columns:1fr 230px;gap:48px;align-items:start}
        @media(max-width:820px){.ab-top{grid-template-columns:1fr}.ab-photo{width:230px}}
        .ab h1{font-family:Archivo,sans-serif;font-weight:800;font-size:clamp(38px,6vw,64px);letter-spacing:-.03em;line-height:1.05;margin:14px 0 22px}
        .ab h1 em{font-style:normal;color:var(--blue)}
        .ab-lead{font-size:19px;line-height:1.7;color:var(--mut);max-width:640px}
        .ab-photo{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:top;filter:grayscale(1);transition:filter .45s ease;border:1px solid var(--line);cursor:pointer}
        .ab-photo:hover,.ab-photo.color{filter:grayscale(0)}
        .ab-p{font-size:17px;line-height:1.75;color:var(--mut);max-width:860px}
        .ab-p b{color:var(--ink)} .ab-p a{text-decoration:underline;text-underline-offset:3px}
        .ab-label{color:var(--mut);margin:44px 0 16px}
        .ab-grid{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
        @media(max-width:720px){.ab-grid{grid-template-columns:1fr}}
        .ab-grid div{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:24px;background:var(--bg)}
        .ab-grid h3{font-family:Archivo,sans-serif;font-size:21px;margin:0 0 8px}
        .ab-grid p{color:var(--mut);margin:0}
        .ab-list{list-style:none;padding:0;margin:0}
        .ab-list li{padding:16px 2px;border-bottom:1px solid var(--line);font-size:16px}
        .ab-list a{text-decoration:none;font-weight:600}
        .ab-list span{color:var(--mut)}
        .ab-social{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
        @media(max-width:720px){.ab-social{grid-template-columns:repeat(2,1fr)}}
        .ab-social a{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:18px;text-decoration:none;background:var(--bg)}
        .ab-foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:22px clamp(20px,5vw,64px);border-top:1px solid var(--line);color:var(--mut)}
      `}</style>
      <header className="ab-head">
        <a className="ab-mono" href="/" style={{ textDecoration: "none" }}>← ReyzzPrjkt</a>
        <span className="ab-mono">About</span>
      </header>
      <div className="ab-wrap">
        <p className="ab-mono" style={{ color: "var(--mut)" }}>About</p>
        <div className="ab-top">
          <div>
            <h1>ReyzzPrjkt itu <em>Muhammad Rizqi.</em></h1>
            <p className="ab-lead">Gabutnya produktif. Dari iseng-iseng berhadiah, lahirlah OS di browser, download manager, sampai skill hemat token — semua dirawat dan terus dikembangkan.</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={`ab-photo${color ? " color" : ""}`} src="/rizqi.jpg" alt="Muhammad Rizqi" onClick={() => setColor(!color)} />
        </div>
        <p className="ab-p">Halo, gw <b>Rizqi</b>. Di internet gw nongol sebagai <b>ReyzzPrjkt</b>. Modal gw cuma rasa penasaran sama waktu luang — sisanya nekat. Kalau ada yang kelihatan seru buat dibikin, biasanya langsung gw bikin.</p>
        <p className="ab-p">Yang udah lahir dari gabut: <a href="/projects/macos">macOS di browser</a>, <a href="/projects/iddm">IDDM</a>, <a href="/projects/ngirit">Ngirit</a>, dan teman-temannya. Yang berikutnya? Lagi dimasak. Sisanya? Just Do It.</p>
        <p className="ab-label ab-mono">Mode Gabut</p>
        <div className="ab-grid">
          <div><h3>Iseng Berhadiah</h3><p>Coba bikin ah, jadi beneran</p></div>
          <div><h3>Detail-Oriented</h3><p>Setiap tombol fungsi, setiap detail kerasa</p></div>
          <div><h3>Bagi-bagi Gratis</h3><p>IDDM &amp; Ngirit open source</p></div>
        </div>
        <p className="ab-label ab-mono">Hasil Gabut</p>
        <ul className="ab-list">
          {PROJECTS.map((p) => (
            <li key={p.slug}><a href={`/projects/${p.slug}`}>{p.name}</a><span> — {p.url ? p.url.replace("https://", "") : p.status}</span></li>
          ))}
        </ul>
        <p className="ab-label ab-mono">Nongol di Sini</p>
        <div className="ab-social">
          <a href="https://github.com/reyzzprjkt">GitHub</a>
          <a href="https://instagram.com/rezzzackrmn">Instagram</a>
          <a href="https://facebook.com/rizqiwoii27">Facebook</a>
          <a href="https://tiktok.com/@reyzzprjkt">TikTok</a>
          <a href="mailto:reyzzprjkt@gmail.com">Email</a>
        </div>
      </div>
      <footer className="ab-foot ab-mono"><span>© ReyzzPrjkt</span><span>Just Do It.</span></footer>
    </main>
  );
}
