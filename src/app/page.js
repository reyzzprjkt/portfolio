"use client";

import { useEffect, useState } from "react";
import { Search, Settings, Lock, MapPin, Github, Instagram, Facebook, Music2, Mail } from "lucide-react";
import Avatar from "@/components/Avatar";

const EMAIL = "reyzzprjkt@gmail.com";
const GREETING =
  "Halo, gw Rizqi dari Ngoro, Jombang. Gw suka bikin website yang gak cuma enak dilihat, tapi juga enak dipakai. Sisanya? Just Do It.";

const PROJECTS = [
  {
    id: "macos",
    name: "macOS Portfolio",
    img: "/projects/macos.jpg",
    href: "https://macos.reyzzprjkt.my.id",
    label: "macos.reyzzprjkt.my.id",
    desc: "macOS beneran di browser — Finder, Dock, Stage Manager, sampai lock screen-nya hidup. Semua bisa diklik, bukan gambar diam.",
    meta: "Next.js · React · Zustand",
    detail: ["Boot → lock screen → desktop, password apa aja bisa masuk", "Finder, Dock, Stage Manager, Spaces + Mission Control", "Window bisa di-drag, resize, snap, minimize genie", "Bahasa Inggris/Indonesia, mode HP ala iOS"],
  },
  {
    id: "windows",
    name: "Windows Portfolio",
    img: "/projects/windows.jpg",
    href: "https://windows.reyzzprjkt.my.id",
    label: "windows.reyzzprjkt.my.id",
    desc: "Windows 11 di browser. Taskbar tengah, Start menu, Settings beneran — boot sampai desktop-nya berasa Windows asli.",
    meta: "Next.js · React · Tailwind CSS",
    detail: ["Boot Windows → lock screen → desktop", "Taskbar tengah, Start menu, Search, Settings", "Window drag/resize/snap kayak Windows asli", "Wallpaper Bloom asli, ikon SVG"],
  },
  {
    id: "smk",
    name: "SMK Anomali",
    img: "/projects/smk.jpg",
    href: "https://smkanomali.ontrial.my.id",
    label: "smkanomali.ontrial.my.id",
    desc: "Website sekolah + CMS: berita, galeri, jurusan, akun guru & siswa, PR to-do list, sampai PPDB online.",
    meta: "Next.js · Tailwind CSS · CMS",
    detail: ["Berita, galeri, jurusan, agenda, prestasi", "CMS 3 role: Administrator, Guru, Siswa", "PR to-do list dari guru ke siswa", "PPDB online + upload PDF, kuota & saklar buka/tutup"],
  },
  {
    id: "iddm",
    name: "IDDM",
    img: "/projects/iddm.jpg",
    href: "https://iddm.reyzzprjkt.my.id",
    label: "iddm.reyzzprjkt.my.id",
    desc: "Indonesian Download Manager — download manager open source ala IDM, gratis tanpa langganan. Mesin Rust, desktop + Android.",
    meta: "Rust · Tauri · React",
    detail: ["Download multi-koneksi segmented, pause/resume persisten", "Folder rapi otomatis: IDDM/Compressed, IDDM/Video, dst", "Tema terang/gelap + warna aksen bisa diatur di aplikasi", "Open source MIT, rilis v0.1.5: installer Windows + APK Android signed"],
  },
  {
    id: "ngirit",
    name: "Ngirit",
    img: "/projects/ngirit.jpg",
    href: "https://github.com/reyzzprjkt/ngirit",
    label: "github.com/reyzzprjkt/ngirit",
    desc: "Skill hemat token Bahasa Indonesia buat AI coding agent. Ngapain boros token, kalau irit bisa.",
    meta: "Markdown skill · Benchmark Node.js",
    detail: ["Output −68% di benchmark terbuka, tes tetap lolos", "3 pilar: ngomong irit, kode minimal, baca seperlunya", "Level irit / super irit / pelit", "Install plugin Claude Code + Codex, atau tempel AGENTS.md"],
  },
  { id: "soon1", name: "Coming Soon", soon: true, desc: "Project berikutnya lagi disiapin. Tunggu aja.", meta: "Segera hadir" },
  { id: "soon2", name: "Coming Soon", soon: true, desc: "Satu lagi masih rahasia. Yang jelas, gak bakal biasa aja.", meta: "Segera hadir" },
];

const SKILLS = [
  { name: "Next.js", level: 90 },
  { name: "React", level: 88 },
  { name: "Tailwind CSS", level: 92 },
  { name: "JavaScript", level: 85 },
  { name: "Zustand", level: 80 },
  { name: "GSAP", level: 76 },
  { name: "GitHub", level: 84 },
  { name: "Vercel", level: 82 },
];

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/reyzzprjkt", Icon: Github },
  { label: "Instagram", href: "https://instagram.com/rezzzackrmn", Icon: Instagram },
  { label: "Facebook", href: "https://facebook.com/rizqiwoii27", Icon: Facebook },
  { label: "TikTok", href: "https://tiktok.com/@reyzzprjkt", Icon: Music2 },
];


export default function Home() {
  const [tab, setTab] = useState("projects");
  const [sel, setSel] = useState(0);
  const [skill, setSkill] = useState(null);
  const [detail, setDetail] = useState(false);
  const [panel, setPanel] = useState(null);
  const [query, setQuery] = useState("");
  const [waveOn, setWaveOn] = useState(true);
  const [cardsOn, setCardsOn] = useState(true);
  const [clock, setClock] = useState("");
  const project = PROJECTS[sel];

  useEffect(() => {
    const tick = () =>
      setClock(
        new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", "."),
      );
    tick();
    const t = setInterval(tick, 20000);
    return () => clearInterval(t);
  }, []);


  useEffect(() => {
    const onKey = (e) => {
      if (tab !== "projects") return;
      if (e.key === "ArrowRight") setSel((s) => Math.min(s + 1, PROJECTS.length - 1));
      if (e.key === "ArrowLeft") setSel((s) => Math.max(s - 1, 0));
      if (e.key === "Enter" && !PROJECTS[sel].soon) window.open(PROJECTS[sel].href, "_blank");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, sel]);

  const bg = project.soon ? "/projects/macos.jpg" : project.img;

  return (
    <main className="ps">
      <div className="bg" key={bg} style={{ backgroundImage: `url(${bg})` }} aria-hidden="true" />
      {waveOn && (tab === "about" || project.soon) && (
        <div className="wave-bg" aria-hidden="true">
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none">
            <defs>
              <linearGradient id="wg" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset=".35" stopColor="#7dd3fc" stopOpacity=".85" />
                <stop offset=".65" stopColor="#c4b5fd" stopOpacity=".7" />
                <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path
                key={i}
                className={`wave w${i}`}
                d={`M-100 ${430 + i * 34} C 260 ${300 + i * 30}, 520 ${560 - i * 18}, 820 ${440 + i * 26} S 1280 ${330 + i * 30}, 1560 ${470 + i * 22}`}
                fill="none"
                stroke="url(#wg)"
                strokeWidth={i === 2 ? 3 : 1.6}
              />
            ))}
          </svg>
        </div>
      )}
      <div className="shade" aria-hidden="true" />

      <div className="content">
        <header className="top">
          <nav className="tabs" aria-label="Tab utama">
            <button className={tab === "projects" ? "on" : ""} onClick={() => setTab("projects")}>Projects</button>
            <button className={tab === "about" ? "on" : ""} onClick={() => setTab("about")}>About</button>
          </nav>
          <div className="right">
            <button className="icon-btn" onClick={() => setPanel("search")} aria-label="Cari project">
              <Search size={22} strokeWidth={2} aria-hidden="true" />
            </button>
            <button className="icon-btn" onClick={() => setPanel("settings")} aria-label="Pengaturan">
              <Settings size={23} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button className="icon-btn av-btn" onClick={() => setTab("about")} aria-label="Profil Rizqi">
              <Avatar className="av" />
            </button>
            <span className="clock">{clock}</span>
          </div>
        </header>

        {tab === "projects" ? (
          <>
            <div className="rail" role="listbox" aria-label="Daftar project">
              {PROJECTS.map((p, i) => (
                <div className="rail-item" key={p.id}>
                  <button
                    role="option"
                    aria-selected={i === sel}
                    aria-label={p.soon ? "Coming Soon" : p.name}
                    className={`tile ${i === sel ? "sel" : ""} ${p.soon ? "soon" : ""}`}
                    onClick={() => setSel(i)}
                    onMouseEnter={() => setSel(i)}
                  >
                    {p.soon ? (
                      <Lock className="q" size={44} strokeWidth={2.6} aria-hidden="true" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.img} alt="" />
                    )}
                  </button>
                  {i === sel && (
                    <div className="sel-label">
                      <b>{p.name}</b>
                      <span>{p.soon ? "Segera hadir" : `Live · ${p.label}`}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <section className="hero" key={project.id}>
              <p className="kicker">FREELANCE VIBE ENGINEER — NGORO, JOMBANG</p>
              <h1>
                <b>{project.name}</b>
              </h1>
              <p className="proj-desc">{project.desc}</p>
              <div className="row">
                {project.soon ? (
                  <span className="open disabled" aria-disabled="true">Segera Hadir</span>
                ) : (
                  <a className="open" href={project.href} target="_blank" rel="noreferrer">Buka Project</a>
                )}
                <button className="dots" onClick={() => setDetail(true)} aria-label={`Detail ${project.name}`}>···</button>
              </div>
            </section>

            {cardsOn && <div className="cards">
              <div className="card">
                <p className="t">PROJECT</p>
                <p className="v">5 live · 2 coming soon</p>
                <p className="s">macOS · Windows · SMK Anomali · IDDM · Ngirit</p>
              </div>
              <div className="card">
                <p className="t">STACK</p>
                <p className="v">Next.js · React · Tailwind</p>
                <p className="s">JavaScript · Zustand · GSAP · GitHub · Vercel</p>
              </div>
              <div className="card">
                <p className="t">STATUS</p>
                <p className="v">{project.soon ? "Segera hadir" : "Live"}</p>
                <p className="s">{project.soon ? "Lagi disiapin" : project.label}</p>
              </div>
            </div>}
          </>
        ) : (
          <section className="about">
            <div className="about-head">
              <Avatar className="about-av" />
              <div>
                <h1 className="about-name">Rizqi</h1>
                <p className="handle">@reyzzprjkt · Freelance Vibe Engineer</p>
                <p className="loc"><MapPin size={15} /> Ngoro, Jombang — Jawa Timur</p>
              </div>
            </div>
            <p className="sub about-bio">{GREETING}</p>

            <h2 className="sec">STACK</h2>
            <div className="skills-wrap"><div className="skills" onMouseLeave={() => setSkill(null)}>
              {SKILLS.map((s) => (
                <button
                  className={`skill ${skill?.name === s.name ? "active" : ""}`}
                  key={s.name}
                  type="button"
                  aria-label={`${s.name} ${s.level} persen`}
                  onMouseEnter={() => setSkill(s)}
                  onFocus={() => setSkill(s)}
                  onClick={() => setSkill(s)}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <div className={`skill-bar ${skill ? "show" : ""}`} aria-hidden={!skill}>
              <div className="skill-bar-head">
                <span>{skill ? skill.name : ""}</span>
                <b>{skill ? `${skill.level}%` : ""}</b>
              </div>
              <div className="bar">
                <i style={{ width: skill ? `${skill.level}%` : "0%" }} />
              </div>
            </div>
            </div>

            <h2 className="sec">SOSMED</h2>
            <div className="chips">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a className="chip link" key={label} href={href} target="_blank" rel="noreferrer">
                  <Icon size={16} /> {label}
                </a>
              ))}
              <a className="chip link" href={`mailto:${EMAIL}`}>
                <Mail size={16} /> Email
              </a>
            </div>


            <a className="open say" href={`mailto:${EMAIL}`}>Say Hello</a>
          </section>
        )}
      </div>

      {panel && (
        <div className="overlay" role="dialog" aria-modal="true" onClick={() => setPanel(null)}>
          <div className="sheet panel-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-body">
              {panel === "search" ? (
                <>
                  <h2>Cari Project</h2>
                  <input className="search-input" autoFocus placeholder="Ketik nama project…" value={query}
                    onChange={(e) => setQuery(e.target.value)} aria-label="Cari project" />
                  <div className="search-list">
                    {PROJECTS.map((p, i) => ({ p, i }))
                      .filter(({ p }) => p.name.toLowerCase().includes(query.toLowerCase()))
                      .map(({ p, i }) => (
                        <button key={p.id} className="search-item" onClick={() => { setSel(i); setTab("projects"); setPanel(null); setQuery(""); }}>
                          <b>{p.name}</b><span>{p.soon ? "Segera hadir" : p.label}</span>
                        </button>
                      ))}
                  </div>
                </>
              ) : (
                <>
                  <h2>Pengaturan</h2>
                  <button className="search-item" onClick={() => setWaveOn(!waveOn)}>
                    <b>Animasi gelombang</b><span>{waveOn ? "Nyala" : "Mati"}</span>
                  </button>
                  <button className="search-item" onClick={() => setCardsOn(!cardsOn)}>
                    <b>Kartu info</b><span>{cardsOn ? "Tampil" : "Sembunyi"}</span>
                  </button>
                </>
              )}
              <div className="row"><button className="close-btn" onClick={() => setPanel(null)}>Tutup</button></div>
            </div>
          </div>
        </div>
      )}

      {detail && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={`Detail ${project.name}`} onClick={() => setDetail(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            {!project.soon && <img className="sheet-img" src={project.img} alt="" />}
            <div className="sheet-body">
              <p className="kicker">{project.soon ? "SEGERA HADIR" : `LIVE · ${project.label}`}</p>
              <h2>{project.name}</h2>
              <p className="sheet-desc">{project.desc}</p>
              {project.detail && (
                <ul className="sheet-list">
                  {project.detail.map((d) => <li key={d}>{d}</li>)}
                </ul>
              )}
              <p className="sheet-meta">{project.meta}</p>
              <div className="row">
                {!project.soon && <a className="open" href={project.href} target="_blank" rel="noreferrer">Buka Project</a>}
                <button className="close-btn" onClick={() => setDetail(false)}>Tutup</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .ps {
          position: relative; min-height: 100vh; color: #fff; overflow-x: hidden;
          font-family: "Segoe UI", system-ui, sans-serif; background: #050a1e;
        }
        .bg {
          position: fixed; inset: 0; background-size: cover; background-position: center;
          filter: saturate(1.05);
          
        }
        .wave-bg {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background: radial-gradient(120% 90% at 50% 0%, #1d3a8f 0%, #0a1a4d 45%, #04081f 100%);
          animation: fade .5s ease;
        }
        .wave-bg svg { width: 100%; height: 100%; display: block; }
        .wave { animation: drift 7s ease-in-out infinite alternate; will-change: transform; }
        .w1 { animation-duration: 8.5s; opacity: .75; }
        .w2 { animation-duration: 6s; }
        .w3 { animation-duration: 9.5s; opacity: .6; }
        .w4 { animation-duration: 7.5s; opacity: .45; }
        .w5 { animation-duration: 10.5s; opacity: .35; }
        @keyframes drift {
          from { transform: translateX(-90px) translateY(26px); }
          to { transform: translateX(90px) translateY(-34px); }
        }
        .shade {
          position: fixed; inset: 0;
          background:
            linear-gradient(90deg, rgba(4,8,24,.74), rgba(4,8,24,.28) 55%, rgba(4,8,24,.48)),
            linear-gradient(180deg, rgba(4,8,24,.4), transparent 30%, transparent 52%, rgba(4,8,24,.9));
        }
        .content { position: relative; z-index: 1; max-width: 1440px; margin: 0 auto; }
        .top {
          display: flex; justify-content: space-between; align-items: center; gap: 18px;
          padding: 30px 54px 0;
        }
        .tabs { display: flex; gap: 38px; }
        .tabs button {
          background: none; border: 0; color: rgba(255,255,255,.62); cursor: pointer;
          font-size: 21px; font-weight: 300; letter-spacing: .3px; padding: 8px 2px; min-height: 44px;
        }
        .tabs button.on { color: #fff; font-weight: 600; }
        .right { display: flex; align-items: center; gap: 24px; }
        .right :global(.av) {
          width: 46px; height: 46px; border-radius: 50%; overflow: hidden; flex: none;
          border: 2px solid rgba(255,255,255,.65);
        }
        .clock { font-size: 19px; font-weight: 300; min-width: 52px; }
        .rail {
          display: flex; gap: 16px; padding: 34px 54px 6px; align-items: flex-start;
          overflow-x: auto; scrollbar-width: none;
        }
        .rail::-webkit-scrollbar { display: none; }
        .rail-item { display: flex; align-items: flex-start; gap: 14px; flex: none; }
        .tile {
          width: 84px; height: 84px; border-radius: 18px; overflow: hidden; position: relative;
          border: 0; padding: 0; cursor: pointer; flex: none;
          box-shadow: 0 8px 24px rgba(0,0,0,.5);
          transition: width .28s ease, height .28s ease, border-radius .28s ease;
          background: #16213c;
        }
        .tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .tile.sel {
          width: 126px; height: 126px; border-radius: 24px;
          outline: 2.5px solid #fff; outline-offset: 3px;
        }
        .tile.soon {
          background: linear-gradient(150deg, #263449, #0d1626);
          display: flex; align-items: center; justify-content: center;
        }
        .tile .q { font-size: 38px; font-weight: 200; color: rgba(255,255,255,.4); }
        .sel-label { align-self: center; max-width: 220px; }
        .sel-label b { font-size: 21px; font-weight: 600; display: block; }
        .sel-label span { color: rgba(255,255,255,.78); font-size: 15px; }
        .hero { padding: 58px 54px 0; max-width: 920px; animation: fade .4s ease; }
        @keyframes fade { from { opacity: .35; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .kicker { letter-spacing: 4px; font-size: 12.5px; font-weight: 700; color: rgba(255,255,255,.88); }
        h1 { font-size: clamp(40px, 6vw, 66px); font-weight: 300; line-height: 1.06; letter-spacing: -1px; margin: 14px 0 16px; }
        h1 b { font-weight: 700; }
        .sub { font-size: 18.5px; font-weight: 300; line-height: 1.6; color: rgba(255,255,255,.94); max-width: 620px; }
        .proj-desc { margin-top: 18px; font-size: 16.5px; line-height: 1.6; color: rgba(255,255,255,.85); max-width: 620px; font-weight: 300; }
        .proj-desc b { font-weight: 700; color: #fff; }
        .row { display: flex; gap: 14px; margin-top: 32px; align-items: center; }
        .open {
          background: #fff; color: #0b1226; font-weight: 700; font-size: 17px;
          padding: 15px 44px; border-radius: 999px; display: inline-flex; align-items: center; min-height: 52px;
        }
        .open:hover { background: #dbeafe; }
        .open.disabled { background: rgba(255,255,255,.22); color: rgba(255,255,255,.75); cursor: default; }
        .dots {
          width: 52px; height: 52px; border-radius: 50%; background: rgba(255,255,255,.16);
          backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center;
          font-size: 20px; letter-spacing: 2px; color: #fff;
        }
        .icon-btn {
          background: none; border: 0; color: #fff; cursor: pointer; padding: 6px;
          display: inline-flex; align-items: center; border-radius: 999px; min-height: 44px;
        }
        .icon-btn:hover { background: rgba(255,255,255,.16); }
        .panel-sheet { width: min(440px, 100%); }
        .search-input {
          width: 100%; min-height: 52px; border-radius: 999px; padding: 0 20px; font: inherit;
          border: 1px solid rgba(255,255,255,.35); background: rgba(255,255,255,.12); color: #fff;
          margin: 6px 0 14px; outline: none;
        }
        .search-input::placeholder { color: rgba(255,255,255,.6); }
        .search-list { display: grid; gap: 8px; }
        .search-item {
          display: flex; justify-content: space-between; align-items: center; gap: 12px;
          width: 100%; min-height: 52px; padding: 10px 18px; border-radius: 16px; cursor: pointer;
          background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2);
          color: #fff; font: inherit; text-align: left; margin-bottom: 8px;
        }
        .search-item:hover { background: #fff; color: #0b1226; }
        .search-item span { opacity: .75; font-size: 14px; }
        .overlay {
          position: fixed; inset: 0; z-index: 20; background: rgba(2,6,23,.62);
          backdrop-filter: blur(8px); display: grid; place-items: center; padding: 20px;
          animation: fade .25s ease;
        }
        .sheet {
          width: min(560px, 100%); max-height: 88vh; overflow: auto; border-radius: 24px;
          background: rgba(15,23,42,.92); border: 1px solid rgba(255,255,255,.25); color: #fff;
        }
        .sheet-img { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; }
        .sheet-body { padding: 24px 26px 28px; }
        .sheet-body h2 { font-size: 32px; margin: 8px 0 10px; }
        .sheet-desc { line-height: 1.6; color: rgba(255,255,255,.85); font-weight: 300; }
        .sheet-list { margin: 16px 0 0 18px; line-height: 1.9; color: rgba(255,255,255,.9); }
        .sheet-meta { margin-top: 16px; font-weight: 700; font-size: 14px; letter-spacing: 1px; }
        .close-btn {
          min-height: 52px; padding: 0 26px; border-radius: 999px; cursor: pointer;
          background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.3);
          color: #fff; font: inherit; font-weight: 700;
        }
        .cards { display: flex; gap: 16px; padding: 50px 54px 48px; flex-wrap: wrap; }
        .card {
          flex: 1; min-width: 240px; max-width: 320px; background: rgba(13,20,38,.55);
          backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,.14);
          border-radius: 18px; padding: 20px 22px;
        }
        .card .t { font-size: 13px; letter-spacing: 1.6px; color: rgba(255,255,255,.68); font-weight: 700; }
        .card .v { font-size: 19px; font-weight: 600; margin-top: 8px; line-height: 1.4; }
        .card .s { color: rgba(255,255,255,.75); font-size: 14px; margin-top: 5px; line-height: 1.5; }
        .about { padding: 48px 54px 64px; max-width: 1120px; animation: fade .4s ease; }
        .about-head { display: flex; gap: 26px; align-items: center; flex-wrap: wrap; }
        .about :global(.about-av) {
          width: 128px; height: 128px; border-radius: 50%; overflow: hidden; flex: none;
          border: 3px solid rgba(255,255,255,.7);
        }
        .about-name { margin: 0; font-weight: 700; }
        .handle { font-size: 17px; color: rgba(255,255,255,.85); margin-top: 6px; }
        .loc { display: flex; align-items: center; gap: 6px; color: rgba(255,255,255,.75); margin-top: 8px; }
        .about-bio { margin-top: 30px; }
        .sec { font-size: 14px; letter-spacing: 2.4px; font-weight: 700; margin: 40px 0 16px; color: rgba(255,255,255,.85); }
        .chips { display: flex; flex-wrap: wrap; gap: 11px; }
        .chip {
          background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.25);
          backdrop-filter: blur(10px); padding: 10px 18px; border-radius: 999px; font-weight: 600;
          display: inline-flex; align-items: center; gap: 8px; min-height: 44px; color: #fff;
        }
        a.chip:hover { background: #fff; color: #0b1226; }
        .skills-wrap { width: fit-content; max-width: 100%; }
        .skills {
          display: flex; flex-wrap: nowrap; gap: 10px; overflow-x: auto; scrollbar-width: none;
          padding: 4px 2px;
        }
        .skills::-webkit-scrollbar { display: none; }
        .skill {
          flex: none;
          background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.25);
          backdrop-filter: blur(10px); border-radius: 999px; padding: 10px 16px; color: #fff;
          cursor: pointer; font: inherit; font-size: 15px; font-weight: 600; min-height: 44px;
        }
        .skill.active, .skill:hover { background: #fff; color: #0b1226; }
        .skill-bar { min-height: 44px; margin-top: 10px; opacity: 0; transition: opacity .3s ease; }
        .skill-bar.show { opacity: 1; }
        .skill-bar-head {
          display: flex; justify-content: space-between; align-items: baseline;
          font-weight: 600; font-size: 15px; min-height: 22px;
        }
        .skill-bar .bar {
          height: 8px; border-radius: 999px; margin-top: 8px;
          background: rgba(255,255,255,.18); overflow: hidden;
        }
        .skill-bar .bar i {
          display: block; height: 100%; border-radius: 999px;
          background: linear-gradient(90deg, #38bdf8, #a78bfa);
          transition: width .7s ease;
        }
        .stars { display: none; }
        .star {
          background: rgba(13,20,38,.55); backdrop-filter: blur(16px);
          border: 1px solid rgba(255,255,255,.14); border-radius: 18px; padding: 18px 20px;
          display: flex; flex-direction: column; gap: 7px; color: #fff;
        }
        .star:hover { background: rgba(255,255,255,.92); color: #0b1226; }
        .star-name { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; word-break: break-all; }
        .star-desc { opacity: .78; line-height: 1.5; font-size: 14.5px; font-weight: 300; }
        .star-meta { font-size: 13.5px; font-weight: 600; }
        .say { margin-top: 44px; }
        button:focus-visible, a:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
        @media (max-width: 720px) {
          .top { padding: 20px 20px 0; }
          .tabs { gap: 26px; }
          .tabs button { font-size: 18px; }
          .right { gap: 16px; }
          .clock { display: none; }
          .rail { padding: 24px 20px 6px; }
          .tile { width: 66px; height: 66px; border-radius: 15px; }
          .tile.sel { width: 98px; height: 98px; border-radius: 19px; }
          .sel-label { max-width: 150px; }
          .sel-label b { font-size: 17px; }
          .sel-label span { font-size: 13px; }
          .hero { padding: 36px 20px 0; }
          .icon-btn {
          background: none; border: 0; color: #fff; cursor: pointer; padding: 6px;
          display: inline-flex; align-items: center; border-radius: 999px; min-height: 44px;
        }
        .icon-btn:hover { background: rgba(255,255,255,.16); }
        .panel-sheet { width: min(440px, 100%); }
        .search-input {
          width: 100%; min-height: 52px; border-radius: 999px; padding: 0 20px; font: inherit;
          border: 1px solid rgba(255,255,255,.35); background: rgba(255,255,255,.12); color: #fff;
          margin: 6px 0 14px; outline: none;
        }
        .search-input::placeholder { color: rgba(255,255,255,.6); }
        .search-list { display: grid; gap: 8px; }
        .search-item {
          display: flex; justify-content: space-between; align-items: center; gap: 12px;
          width: 100%; min-height: 52px; padding: 10px 18px; border-radius: 16px; cursor: pointer;
          background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2);
          color: #fff; font: inherit; text-align: left; margin-bottom: 8px;
        }
        .search-item:hover { background: #fff; color: #0b1226; }
        .search-item span { opacity: .75; font-size: 14px; }
        .overlay {
          position: fixed; inset: 0; z-index: 20; background: rgba(2,6,23,.62);
          backdrop-filter: blur(8px); display: grid; place-items: center; padding: 20px;
          animation: fade .25s ease;
        }
        .sheet {
          width: min(560px, 100%); max-height: 88vh; overflow: auto; border-radius: 24px;
          background: rgba(15,23,42,.92); border: 1px solid rgba(255,255,255,.25); color: #fff;
        }
        .sheet-img { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; }
        .sheet-body { padding: 24px 26px 28px; }
        .sheet-body h2 { font-size: 32px; margin: 8px 0 10px; }
        .sheet-desc { line-height: 1.6; color: rgba(255,255,255,.85); font-weight: 300; }
        .sheet-list { margin: 16px 0 0 18px; line-height: 1.9; color: rgba(255,255,255,.9); }
        .sheet-meta { margin-top: 16px; font-weight: 700; font-size: 14px; letter-spacing: 1px; }
        .close-btn {
          min-height: 52px; padding: 0 26px; border-radius: 999px; cursor: pointer;
          background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.3);
          color: #fff; font: inherit; font-weight: 700;
        }
        .cards { padding: 36px 20px 44px; }
          .card { max-width: none; }
          .about { padding: 36px 20px 56px; }
          .about :global(.about-av) { width: 96px; height: 96px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero, .about, .wave-bg, .wave { animation: none; }
          .tile, .bg { transition: none; }
        }
      `}</style>
    </main>
  );
}
