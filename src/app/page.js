"use client";
import { useEffect, useRef, useState } from "react";

const T = {
  id: {
    nav: ["Projects", "The Lineup", "About", "Contact"], hello: "Say Hello",
    h1a: "Selamat datang di", h1b: "tempat gabut", h1c: "saya.",
    bio: "Dari sebuah ide gabut — iseng-iseng berhadiah, yang awalnya cuma coba bikin ah, lama-lama jadi beneran. Di sini isinya hasil gabut yang kepakai. Sisanya? Just Do It.",
    see: "Lihat Project", micro: "7 Project · 2 Masih Dimasak ·",
    sec1: <>Tujuh project.<br />Satu <em>wadah.</em></>,
    lead1: "OS di browser, website sekolah + CMS, download manager, skill hemat token, manajer sosmed, sampai server lokal. Lima live bisa diklik, dua lagi masih dimasak.",
    soon: "Masih ada yang lagi dimasak. Pantengin aja.",
    prin: [
      ["Semua tombol harus fungsi", "Gak ada tombol pajangan. Setiap kontrol yang kelihatan, harus beneran kerja."],
      ["Ringan di perangkat apa pun", "Dibuka dari mana aja tetap ngebut. Ringan, tapi tetap kerasa hidup."],
      ["Detail harus kerasa", "Proporsi, simetri, dan motion — dinilai dari rasa, bukan cuma fungsi."],
    ],
    ctaTag: "Open for freelance · Free to say hello",
    ctaH: <>Just <em>do it</em> with me.</>,
    ctaP: "Open buat freelance web dan kolaborasi. Ceritain kebutuhan lu, gw yang bangun.",
    foot: "Reyzz Prjkt — tempat gabut yang kepakai. Bikin website yang enak dilihat, juga enak dipakai.",
  },
  en: {
    nav: ["Projects", "The Lineup", "About", "Contact"], hello: "Say Hello",
    h1a: "Selamat datang di", h1b: "tempat gabut", h1c: "saya.",
    bio: "From one idle idea — just messing around, until let me try building that turned into something real. This is where the useful results of doing nothing live. The rest? Just Do It.",
    see: "See Projects", micro: "7 Projects · 2 Still Cooking ·",
    sec1: <>Seven projects.<br />One <em>home.</em></>,
    lead1: "Operating systems in the browser, a school website + CMS, a download manager, a token-saving skill, a social media manager, and a local server. Five live and clickable, two still cooking.",
    soon: "More is still cooking. Stay tuned.",
    prin: [
      ["Every button must work", "No decorative buttons. Every visible control has to actually do something."],
      ["Light on any device", "Fast wherever you open it. Light, yet alive."],
      ["Details you can feel", "Proportion, symmetry, and motion — judged by feel, not just function."],
    ],
    ctaTag: "Open for freelance · Free to say hello",
    ctaH: <>Just <em>do it</em> with me.</>,
    ctaP: "Open for freelance web work and collaboration. Tell me what you need, I'll build it.",
    foot: "Reyzz Prjkt — idle ideas that turned useful. Building websites that look good and feel good to use.",
  },
};

const PROJECTS = [
  { img: "/projects/shots/macos-1.png", icon: "/projects/icons/macos-portfolio-artcraft.jpg", cat: {id:"OS di Browser",en:"OS in the Browser"}, a: "macOS", b: "Portfolio", acc: "#1659c4",
    desc: {id:"macOS beneran di browser — Finder, Dock, Stage Manager, sampai lock screen-nya hidup.",en:"A real macOS in the browser — Finder, Dock, Stage Manager, even the lock screen is alive."},
    slug: "macos", url: "https://macos.reyzzprjkt.my.id", stack: "Next.js · Zustand · GSAP" },
  { img: "/projects/shots/windows-1.png", icon: "/projects/icons/windows-portfolio-artcraft.jpg", cat: {id:"OS di Browser",en:"OS in the Browser"}, a: "Windows", b: "Portfolio", acc: "#e8590c",
    desc: {id:"Windows 11 di browser. Taskbar tengah, Start menu, Settings beneran.",en:"Windows 11 in the browser. Centered taskbar, Start menu, real Settings."},
    slug: "windows", url: "https://windows.reyzzprjkt.my.id", stack: "React · Tailwind" },
  { img: "/projects/shots/smk-anomali-1.png", icon: "/projects/icons/smk-anomali-artcraft.jpg", cat: {id:"Website Sekolah + CMS",en:"School Website + CMS"}, a: "SMK", b: "Anomali", acc: "#0ca678",
    desc: {id:"Berita, galeri, jurusan, akun guru & siswa, PR to-do list, sampai PPDB online.",en:"News, gallery, majors, teacher & student accounts, homework to-do, online admissions."},
    slug: "smk-anomali", url: "https://smkanomali.ontrial.my.id", stack: "Next.js · Supabase · PWA" },
  { img: "/projects/shots/iddm-1.png", icon: "/projects/icons/iddm-artcraft.jpg", cat: "Download Manager", a: "ID", b: "DM", acc: "#0b82ff",
    desc: {id:"Indonesian Download Manager — open source ala IDM, gratis tanpa langganan. Mesin Rust.",en:"Indonesian Download Manager — open-source IDM-style, free forever. Rust engine."},
    slug: "iddm", url: "https://iddm.reyzzprjkt.my.id", stack: "Rust · Tauri · Android" },
  { img: "/projects/shots/ngirit-agent.png", icon: "/projects/icons/ngirit-artcraft.png", cat: "AI Skill", a: "Ngi", b: "rit", acc: "#d6336c",
    desc: {id:"Skill hemat token Bahasa Indonesia buat AI coding agent. Ngapain boros token, kalau irit bisa.",en:"Indonesian token-saving skill for AI coding agents. Why waste tokens when you can save them."},
    slug: "ngirit", url: "https://github.com/reyzzprjkt/ngirit", stack: "Markdown · Benchmark" },
  { img: "/projects/shots/socioly-1.png", icon: "/projects/icons/socioly-artcraft.png", cat: {id:"Manajer Sosmed",en:"Social Media Manager"}, a: "Socio", b: "ly", acc: "#925a2b",
    desc: {id:"Semua akun sosmed satu dapur buat affiliate + UMKM. Login sekali, jadwal post/status/pesan. Masih dimasak.",en:"All your social accounts in one kitchen for affiliates + SMBs. Log in once, schedule posts/status/messages. Still cooking."},
    slug: "socioly", url: "", status: {id:"Masih dimasak",en:"Still cooking"}, stack: "Desktop · Scheduler" },
  { img: "/projects/shots/larvagon-1.png", icon: "/projects/icons/larvagon-artcraft.png", cat: {id:"Server Lokal",en:"Local Server"}, a: "Larva", b: "gon", acc: "#0ca678",
    desc: {id:"Server lokal ringan ala Laragon: Apache + Nginx + PHP + MariaDB, domain .test otomatis. Masih dimasak.",en:"A light Laragon-style local server: Apache + Nginx + PHP + MariaDB, automatic .test domains. Still cooking."},
    slug: "larvagon", url: "", status: {id:"Masih dimasak",en:"Still cooking"}, stack: "Apache · Nginx · PHP · MariaDB" },
];

export default function Home() {
  const [lang, setLang] = useState("id");
  const [dark, setDark] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [photoColor, setPhotoColor] = useState(false);
  const t = T[lang];

  useEffect(() => {
    const savedLang = localStorage.getItem("rizqi-lang");
    if (savedLang === "en" || savedLang === "id") setLang(savedLang);
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lang]);

  const pickLang = (l) => { setLang(l); localStorage.setItem("rizqi-lang", l); setLangOpen(false); };
  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("rizqi-theme", next ? "dark" : "light");
  };

  return (
    <main data-dark={dark ? "1" : undefined}>
      <header>
        <a className="logo" href="#" aria-label="Reyzz Prjkt — home"><img src="/rp-logo.svg" alt="RP" /><span className="wordmark">Reyzz<em>Prjkt</em></span></a>
        <div className="langwrap">
          <button className="hbtn" onClick={() => setLangOpen(!langOpen)} aria-haspopup="listbox" aria-expanded={langOpen}>
            <span className="lang-label">{lang === "id" ? "ID" : "EN"}</span><span className="globe" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg></span> <span aria-hidden="true">▾</span>
          </button>
          {langOpen && (
            <div className="langmenu" role="listbox">
              <button onClick={() => pickLang("id")} className={lang === "id" ? "on" : ""}>Bahasa Indonesia</button>
              <button onClick={() => pickLang("en")} className={lang === "en" ? "on" : ""}>English</button>
            </div>
          )}
        </div>
        <button className="hbtn darkbtn" onClick={toggleDark} aria-label={dark ? "Light mode" : "Dark mode"}>{dark ? "☀" : "☾"}</button>
        <a className="dl" href="mailto:reyzzprjkt@gmail.com">{t.hello}</a>
      </header>

      <div className="hero">
        <div className="orbit" aria-hidden="true" />
        <img className="orb-ic" src="/projects/icons/macos-portfolio-artcraft.jpg" alt="" style={{ left: -30, top: "26%" }} />
        <img className="orb-ic" src="/projects/icons/ngirit-artcraft.png" alt="" style={{ left: "30%", top: -46 }} />
        <img className="orb-ic" src="/avatar.jpg" alt="" style={{ right: "12%", top: -40 }} />
        <img className="orb-ic" src="/projects/icons/iddm-artcraft.jpg" alt="" style={{ right: "4%", top: "20%" }} />
        <div className="word" aria-label="ReyzzPrjkt"><span>Reyzz</span><span className="word-b" style={{ animationDelay: "0.25s" }}>Prjkt</span></div>
        <h1>{t.h1a} <em>{t.h1b}</em> {t.h1c}</h1>
        <p>{t.bio}</p>
        <div className="btns">
          <a className="btn black" href="#projects">{t.see}</a>
          <a className="btn line" href="/apps">{lang === "id" ? "Aplikasi" : "Apps"}</a>
        </div>
        <p className="micro mono">{t.micro} <b>Next.js React Tailwind</b></p>
      </div>

      <p className="eyebrow">01 <span>/ Projects</span></p>
      <div className="sec reveal" id="projects">
        <h2>{t.sec1}</h2>
        <p className="lead">{t.lead1}</p>
        <div className="apps">
          {PROJECTS.map((p) => (
            <a key={p.a + p.b} href={`/projects/${p.slug}`}>
              <img src={p.icon} alt="" />
              <span>{p.a}{p.b}</span>
            </a>
          ))}
          <a href="#lineup">
            <img src="/projects/icons/coming-soon-artcraft.jpg" alt="" />
            <span>Coming Soon</span>
          </a>
        </div>
      </div>

      <p className="eyebrow">02 <span>/ The Lineup</span></p>
      <div id="lineup" className="lineup-grid">
        {PROJECTS.map((p, i) => (
          <div className="lineup reveal" key={p.a + p.b} style={{ "--acc": p.acc }}>
            <p className="meta"><b>0{i + 1}</b><span>{p.cat[lang] || p.cat}</span></p>
            <img className="shot" src={p.img} alt={`${p.a}${p.b}`} />
            <div className="body">
              <img className="ic" src={p.icon} alt="" />
              <h3>{p.a}<span>{p.b}</span></h3>
              <p>{p.desc[lang]}</p>
              <div className="chips"><span>{p.status ? p.status[lang] : "Live"}</span><span>{p.stack}</span><span>2026</span></div>
              <a className="explore" href={`/projects/${p.slug}`}>Explore {p.a}{p.b} →</a>
            </div>
          </div>
        ))}
        <div className="lineup soon-cell">
          <p className="meta"><b>08</b><span>Coming Soon</span></p>
          <div className="body soon-body">
            <img className="ic soon-ic" src="/projects/icons/coming-soon-artcraft.jpg" alt="" />
            <h3>Coming<span>Soon</span></h3>
            <p>{t.soon}</p>
          </div>
        </div>
      </div>

      <p className="eyebrow" id="about">03 <span>/ {lang === "id" ? "Kata-kata" : "Words"}</span></p>
      <div className="quote-sec reveal">
        <h2>{lang === "id" ? <>Yang iseng, <em>ternyata kepakai.</em></> : <>Messing around, <em>turned useful.</em></>}</h2>
        <p>{lang === "id"
          ? "Awalnya cuma buat senang-senang sendiri. Lama-lama ada yang pakai, ada yang nungguin update-nya. Ya udah, sekalian gw rawat beneran."
          : "It started as fun for myself. Then people started using it, waiting for updates. So I maintain it properly now."}</p>
        <div className="quote-btns">
          <a className="btn black app-btn" href="/apps"><span>{lang === "id" ? "App Lainnya" : "More Apps"}</span><span className="app-arrow">→</span></a>
        </div>
      </div>
      <div className="cta reveal" id="contact">
        <p className="mono" style={{ fontSize: 11, color: "var(--mut)" }}>{t.ctaTag}</p>
        <h2>{t.ctaH}</h2>
        <p>{t.ctaP}</p>
        <a className="btn black" href="mailto:reyzzprjkt@gmail.com">reyzzprjkt@gmail.com</a>
      </div>

      <footer>
        <div className="foot-grid">
          <div>
            <div className="flogo"><img src="/rp-logo.svg" alt="RP" /></div>
            <p>{t.foot}</p>
            <p><a href="/about" className="foot-about-link">About →</a></p>
          </div>
          <div><h4>Projects</h4><ul>
            {PROJECTS.map((p) => <li key={p.a + p.b}><a href={`/projects/${p.slug}`}>{p.a}{p.b}</a></li>)}
          </ul></div>
          <div><h4>Social</h4><ul>
            <li><a href="https://github.com/reyzzprjkt">GitHub</a></li>
            <li><a href="https://instagram.com/rezzzackrmn">Instagram</a></li>
            <li><a href="https://facebook.com/rizqiwoii27">Facebook</a></li>
            <li><a href="https://tiktok.com/@reyzzprjkt">TikTok</a></li>
          </ul></div>
          <div><h4>Contact</h4><ul>
            <li><a href="mailto:reyzzprjkt@gmail.com">Email</a></li>
            <li>Indonesia</li>
          </ul></div>
        </div>
        <div className="foot-bar"><span>© 2026 Reyzz Prjkt</span><span>Just Do It.</span></div>
      </footer>

      <style jsx>{`

:root{--bg:#f2f1ee;--ink:#101014;--mut:rgba(16,16,20,.62);--line:rgba(16,16,20,.16);--blue:#1659c4;--accent:#2d81ff}
main{font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--ink)}
.mono{font-family:"Geist Mono",monospace;text-transform:uppercase;letter-spacing:.16em}
header{position:sticky;top:0;z-index:9;background:rgba(242,241,238,.95);backdrop-filter:blur(6px);
border-bottom:1px solid var(--line);display:flex;align-items:stretch;height:52px}
header .logo{display:flex;align-items:center;gap:12px;padding:0 20px;border-right:1px solid var(--line);text-decoration:none;color:var(--ink)}
.wordmark{font-family:"Adjust Smile",Archivo,sans-serif;font-weight:400;font-size:25px;letter-spacing:0}
.wordmark em{font-family:"Other Hand",cursive;font-style:normal;font-weight:400;color:var(--blue);font-size:1.15em;display:inline-block;transform:translateY(.08em)}
header .logo img{width:32px;height:32px;display:block}
header nav{display:flex;align-items:center;gap:26px;margin-left:auto;padding:0 24px}
header nav a{color:var(--ink);text-decoration:none;font-family:"Geist Mono",monospace;font-size:11px;
text-transform:uppercase;letter-spacing:.14em}
header .dl{background:var(--ink);color:#fff;display:flex;align-items:center;padding:0 24px;
font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.14em;text-decoration:none}
.hero{min-height:calc(100svh - 52px);display:flex;flex-direction:column;align-items:center;justify-content:center;
text-align:center;padding:60px 24px;position:relative;overflow:hidden}
.orbit{position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;transform:translate(-50%,-50%);pointer-events:none;
background:repeating-radial-gradient(circle at center,transparent 0 118px,rgba(16,16,20,.14) 118px 119px,transparent 119px 238px,rgba(16,16,20,.07) 238px 239px);
border-radius:50%}
.orbit i{position:absolute;width:5px;height:5px;border-radius:50%;background:#a9a7a0}
.orb-ic{position:absolute;width:118px;height:118px;box-shadow:0 18px 40px rgba(0,0,0,.22);border-radius:16px;object-fit:cover}
.hero .word{font-family:"Adjust Smile",Archivo,sans-serif;font-weight:400;font-size:clamp(72px,14vw,205px);letter-spacing:0;line-height:.95;position:relative}
.hero h1{font-family:Archivo;font-size:clamp(30px,4.6vw,54px);font-weight:800;letter-spacing:-.02em;line-height:1.05;margin-top:36px}
.hero h1 em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;color:var(--blue)}
.hero p{color:var(--mut);font-size:18px;line-height:1.55;max-width:520px;margin-top:18px}
.btns{display:flex;gap:12px;width:min(640px,100%);margin-top:36px}
.btn{flex:1;display:flex;align-items:center;justify-content:center;height:56px;text-decoration:none;
font-family:"Geist Mono",monospace;font-size:13px;text-transform:uppercase;letter-spacing:.18em;position:relative}
.btn.black{background:var(--ink);color:#fff}
.btn.black::after{content:"›";position:absolute;right:0;top:0;width:56px;height:56px;display:grid;place-items:center;
border-left:1px solid rgba(255,255,255,.25);font-size:20px}
.btn.line{border:1px solid #b9b7b0;color:var(--ink)}
.micro{margin-top:26px;font-size:11px;color:var(--mut)}
.micro b{color:var(--ink)}
.eyebrow{border-top:1px solid var(--line);padding:17px 24px;font-family:"Geist Mono",monospace;
font-size:12px;text-transform:uppercase;letter-spacing:.18em}
.eyebrow span{color:var(--mut)}
.sec{padding:56px 24px 72px;max-width:1240px;margin:0 auto}
.sec h2{font-family:Archivo;font-size:clamp(40px,6.5vw,80px);font-weight:800;letter-spacing:-.02em;line-height:1.02}
.sec h2 em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;color:var(--blue)}
.sec .lead{color:var(--mut);font-size:17px;line-height:1.55;max-width:680px;margin-top:20px}
.apps{display:grid;grid-template-columns:repeat(6,1fr);gap:40px 20px;margin-top:52px}
.apps a{text-decoration:none;color:var(--ink);text-align:center}
.apps img{width:72px;height:72px;border-radius:16px;object-fit:cover}
.apps span{display:block;margin-top:10px;font-size:14px;font-weight:500}
.lineup{border-top:2px solid var(--acc,#1659c4);padding:0 0 64px}
.lineup .meta{padding:16px 24px;font-family:"Geist Mono",monospace;font-size:11px;
text-transform:uppercase;letter-spacing:.16em;color:var(--mut)}
.lineup .shot{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}
.lineup .body{max-width:1240px;margin:0 auto;padding:0 24px;position:relative}
.lineup .ic{width:76px;height:76px;border-radius:16px;object-fit:cover;margin-top:-38px;
box-shadow:0 10px 28px rgba(0,0,0,.18);position:relative;background:#fff}
.lineup h3{font-family:Archivo;font-size:clamp(36px,5vw,56px);font-weight:800;letter-spacing:-.02em;margin-top:22px}
.lineup h3 span{color:var(--acc)}
.lineup p{color:var(--mut);font-size:19px;line-height:1.55;margin-top:12px;max-width:640px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:22px}
.chips span{font-family:"Geist Mono",monospace;font-size:10px;text-transform:uppercase;letter-spacing:.12em;
border:1px solid var(--line);padding:7px 10px;border-radius:2px;background:rgba(255,255,255,.5)}
.chips span:first-child{color:var(--acc);font-weight:700}
.explore{display:inline-block;margin-top:26px;color:var(--ink);text-decoration:none;font-family:"Geist Mono",monospace;
font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:.15em}
.explore::before{content:"● ";color:var(--acc);font-size:9px;vertical-align:2px}
.prin{border-top:1px solid var(--line)}
.prin div{display:grid;grid-template-columns:52px 1fr auto;gap:22px;padding:30px 24px;border-bottom:1px solid var(--line);max-width:1240px;margin:0 auto}
.prin .box{width:48px;height:48px;border:1px solid var(--line);border-radius:4px;display:grid;place-items:center;color:var(--blue);font-weight:900}
.prin h3{font-family:Archivo;font-size:27px;font-weight:800}
.prin p{color:var(--mut);line-height:1.55;margin-top:8px;max-width:640px}
.prin .n{font-family:"Geist Mono",monospace;color:var(--mut);font-size:12px}
.cta{text-align:center;padding:90px 24px}
.cta h2{font-family:Archivo;font-size:clamp(42px,7vw,84px);font-weight:800;letter-spacing:-.02em;line-height:1.02}
.cta h2 em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;color:var(--blue)}
.cta p{color:var(--mut);margin:20px auto 0;max-width:480px;line-height:1.55}
.cta .btn{width:min(560px,100%);flex:none;margin:36px auto 0}
footer{border-top:1px solid var(--line);padding:56px 24px 0}
.foot-grid{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:40px}
footer .flogo img{width:48px;height:48px;display:block}
footer p{color:var(--mut);line-height:1.55;margin-top:14px;max-width:320px}
footer h4{font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.18em;color:var(--mut);margin-bottom:18px}
footer ul{list-style:none}footer li{margin-bottom:14px}
footer a{color:var(--ink);text-decoration:none}
.foot-bar{border-top:1px solid var(--line);margin-top:52px;padding:20px 0;display:flex;justify-content:space-between;
font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.14em;color:var(--mut)}
@media(max-width:760px){header nav{display:none}.apps{grid-template-columns:repeat(3,1fr)}.foot-grid{grid-template-columns:1fr 1fr}.orb-ic{width:52px;height:52px}}

.orb-ic{animation:floaty 7s ease-in-out infinite alternate}
@keyframes floaty{from{transform:translateY(-8px)}to{transform:translateY(10px)}}
.hero .word .word-b{font-family:"Other Hand",cursive;font-style:normal;font-weight:400;color:var(--blue);font-size:1em;display:inline-block;transform:translateY(.08em)}
.hero .word span{display:inline-block;animation:rise .9s cubic-bezier(.2,.7,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:none}}
.lineup-grid{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line)}
.lineup{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding-bottom:40px}
.lineup .meta{display:flex;justify-content:space-between;align-items:center}
.lineup .meta b{background:var(--acc);color:#fff;padding:3px 8px;font-weight:700}
.lineup .body{padding:0 28px}
.lineup h3{font-size:34px}
.lineup p{font-size:17px}
@media(max-width:900px){.lineup-grid{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.lineup-grid{grid-template-columns:1fr}.btns{flex-direction:column}}

.soon-cell{--acc:#101014}.soon-body{padding-top:56px}.soon-ic{margin-top:0}

@font-face{font-family:"Adjust Smile";src:url("/fonts/adjust-smile.otf") format("opentype");font-display:swap}
@font-face{font-family:"Other Hand";src:url("/fonts/other-hand.otf") format("opentype");font-display:swap}
main{transition:background .35s,color .35s}
main[data-dark="1"]{--bg:#121316;--ink:#f2f1ee;--mut:rgba(242,241,238,.6);--line:rgba(242,241,238,.15);--blue:#74aaff}
main[data-dark="1"] header{background:rgba(18,19,22,.95)}
main[data-dark="1"] .btn.black{background:#f2f1ee;color:#101014}
main[data-dark="1"] .btn.black::after{border-left-color:rgba(16,16,20,.25)}
main[data-dark="1"] header .dl{background:#f2f1ee;color:#101014}
main[data-dark="1"] .logo img,main[data-dark="1"] .flogo img{filter:invert(1)}
main[data-dark="1"] .chips span{background:rgba(255,255,255,.06)}
.hbtn{background:none;border:0;border-left:1px solid var(--line);color:var(--ink);cursor:pointer;font-family:"Geist Mono",monospace;font-size:12px;letter-spacing:.12em;padding:0 18px;align-self:stretch}
.langwrap{position:relative;display:flex}
header nav{margin-left:auto}
.langmenu{position:absolute;top:52px;right:0;background:var(--bg);border:1px solid var(--line);display:flex;flex-direction:column;min-width:190px;z-index:20}
.langmenu button{background:none;border:0;color:var(--ink);text-align:left;padding:14px 18px;cursor:pointer;font-family:"Geist Mono",monospace;font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.langmenu button:hover{background:rgba(127,127,127,.12)}
.langmenu button.on{font-weight:700}
.langmenu button.on::after{content:" ✓"}
.reveal{opacity:0;transform:translateY(36px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}
.reveal.in{opacity:1;transform:none}
.globe{display:inline-flex;vertical-align:-4px;color:var(--ink)}
.langwrap{margin-left:auto}
.darkbtn{color:var(--ink)}
header{border-bottom:1px solid var(--ink)}
header .logo{border-right:1px solid var(--ink)}
.langwrap{border-left:1px solid var(--ink)}
.hbtn{border-left:1px solid var(--ink)}
.langwrap .hbtn{border-left:0}
header .dl{border-left:1px solid var(--ink)}
@media(max-width:760px){
  header nav{display:none}
  .lang-label{display:none}
  .globe{display:inline-flex;vertical-align:-4px}
  .langwrap{margin-left:auto}
  .hbtn{padding:0 14px}
  header .dl{padding:0 16px}
  .wordmark{font-size:17px}
}
.wordmark-img{height:30px;width:auto;display:block}
.hero-word-img{width:min(920px,92vw);height:auto;display:block;position:relative;animation:rise .9s cubic-bezier(.2,.7,.2,1) both}

.about{padding:8px clamp(20px,5vw,64px) 56px;max-width:1180px;
background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);
background-size:72px 72px;background-position:center top}
.about-top{display:grid;grid-template-columns:1fr 230px;gap:48px;align-items:start}
@media(max-width:820px){.about-top{grid-template-columns:1fr}}
.about h2{font-family:Archivo,sans-serif;font-weight:800;font-size:clamp(38px,6vw,64px);letter-spacing:-.03em;line-height:1.05;margin:0 0 22px}
.about h2 em{font-style:normal;color:var(--blue)}
.about-photo{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:top;filter:grayscale(1);transition:filter .45s ease;border:1px solid var(--line)}
.about-photo:hover,.about-photo:active,.about-photo.color{filter:grayscale(0)}
.about-photo{cursor:pointer}
@media(max-width:820px){.about-photo{width:min(230px,62vw)}}
.about-p{font-size:17px;line-height:1.75;color:var(--mut);max-width:860px}
.about-p b{color:var(--ink)} .about-p a{color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.about-label{font-size:11px;color:var(--mut);margin:44px 0 16px}
.about-grid{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
@media(max-width:720px){.about-grid{grid-template-columns:1fr}}
.about-grid div{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:24px}
.about-grid h3{font-family:Archivo,sans-serif;font-size:21px;margin:0 0 8px}
.about-grid p{color:var(--mut);margin:0}
.about-list{list-style:none;padding:0;margin:0}
.about-list li{padding:16px 2px;border-bottom:1px solid var(--line);font-size:16px}
.about-list a{color:var(--ink);text-decoration:none;font-weight:600}
.about-list span{color:var(--mut)}
.about-social{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
@media(max-width:720px){.about-social{grid-template-columns:repeat(2,1fr)}}
.about-social a{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:18px;color:var(--ink);text-decoration:none}

.quote-sec{padding:8px clamp(20px,5vw,64px) 64px;max-width:980px;margin:0 auto;text-align:center}
.quote-sec h2{font-family:Archivo,sans-serif;font-weight:800;font-size:clamp(36px,6vw,60px);letter-spacing:-.03em;line-height:1.08;margin:0 0 20px}
.quote-sec h2 em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;color:var(--blue)}
.quote-sec p{font-size:18px;line-height:1.75;color:var(--mut);max-width:680px;margin:0 auto}
.quote-btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:32px}
.quote-btns .btn{flex:none;padding:0 34px}
.app-btn{gap:10px;overflow:hidden;position:relative;transition:transform .18s,box-shadow .18s}
.app-btn:hover{transform:translateY(-3px);box-shadow:0 10px 0 var(--blue)}
.app-btn:active{transform:translateY(1px) scale(.97);box-shadow:0 3px 0 var(--blue)}
.app-arrow{display:inline-block;animation:bob 1.4s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
.cell.flash{animation:cellflash .7s ease both}
@keyframes cellflash{0%{outline:3px solid var(--blue);outline-offset:-3px}100%{outline:3px solid transparent;outline-offset:-3px}}
.quote-btns .btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}
.foot-about{display:flex;gap:16px;align-items:center;margin-top:22px;max-width:420px}
.foot-about img{width:64px;height:64px;object-fit:cover;object-position:top;filter:grayscale(1);transition:filter .45s ease;border:1px solid var(--line)}
.foot-about img:hover,.foot-about img:active{filter:grayscale(0)}
.foot-about p{margin:0;font-size:14px;line-height:1.65;color:var(--mut)}
@media (prefers-reduced-motion: reduce){.reveal{opacity:1;transform:none;transition:none}}
`}</style>
    </main>
  );
}
