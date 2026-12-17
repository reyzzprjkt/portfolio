import { notFound } from "next/navigation";
import { PROJECTS } from "../../../lib/projects";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.tagline + " " + p.story.slice(0, 120),
    openGraph: { title: p.title, description: p.tagline, images: [p.shots[0]] },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const i = PROJECTS.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = PROJECTS[i];
  const others = PROJECTS.filter((x) => x.slug !== slug);
  const num = String(i + 1).padStart(2, "0");
  return (
    <main className="pd">
      <style>{`
        .pd{--bg:#f2f1ee;--ink:#101014;--mut:#6f6e6c;--line:rgba(16,16,20,.16);background:var(--bg);color:var(--ink);font-family:Inter,system-ui,sans-serif;min-height:100vh}
        html[data-theme="dark"] .pd{--bg:#121316;--ink:#f2f1ee;--mut:#a5a49f;--line:rgba(242,241,238,.18)}
        .pd a{color:inherit;text-decoration:none}
        .pd-head{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(20px,5vw,64px);border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg);z-index:5}
        .pd-mono{font-family:"Geist Mono",monospace;font-size:11px;letter-spacing:.16em;text-transform:uppercase}
        .pd-open{background:var(--ink);color:var(--bg);padding:12px 22px}
        .pd-row{display:flex;justify-content:space-between;padding:14px clamp(20px,5vw,64px);border-bottom:1px solid var(--line);color:var(--mut)}
        .pd-hero{text-align:center;padding:clamp(48px,8vw,96px) 20px 56px}
        .pd-icon{width:104px;height:104px;object-fit:cover;border-radius:24px;border:1px solid var(--line)}
        .pd-chip{display:inline-block;background:${p.acc};color:#fff;font-family:"Geist Mono",monospace;font-size:11px;padding:3px 8px;vertical-align:middle;margin-right:10px}
        .pd-name{font-family:Archivo,sans-serif;font-weight:800;font-size:26px;letter-spacing:-.02em;margin-top:22px}
        .pd h1{font-family:Archivo,sans-serif;font-weight:800;font-size:clamp(38px,7vw,76px);letter-spacing:-.03em;line-height:1.05;max-width:900px;margin:26px auto 0}
        .pd h1 em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;color:${p.acc}}
        .pd-story{max-width:680px;margin:26px auto 0;font-size:18px;line-height:1.7;color:var(--mut)}
        .pd-btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:36px}
        .pd-btn{border:1px solid var(--line);padding:16px 26px}
        .pd-btn.solid{background:var(--ink);color:var(--bg)}
        .pd-shot{width:100%;display:block;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
        .pd-sec{padding:clamp(48px,7vw,84px) clamp(20px,5vw,64px)}
        .pd-sec h2{font-family:Archivo,sans-serif;font-weight:800;font-size:clamp(34px,6vw,58px);letter-spacing:-.03em;margin:0 0 40px}
        .pd-sec h2 em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;color:${p.acc}}
        .pd-grid{display:grid;grid-template-columns:repeat(2,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
        @media(max-width:720px){.pd-grid{grid-template-columns:1fr}}
        .pd-cell{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:30px;position:relative}
        .pd-cell .n{position:absolute;top:18px;right:22px;color:var(--mut)}
        .pd-cell h3{font-family:Archivo,sans-serif;font-size:22px;letter-spacing:-.01em;margin:0 0 10px;max-width:85%}
        .pd-cell p{color:var(--mut);line-height:1.65;margin:0}
        .pd-chips{display:flex;flex-wrap:wrap;gap:10px}
        .pd-chips span{border:1px solid var(--line);padding:10px 16px}
        .pd-fam{display:grid;grid-template-columns:repeat(2,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
        @media(max-width:720px){.pd-fam{grid-template-columns:1fr}}
        .pd-fam a{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:26px;display:block}
        .pd-fam img{width:100%;aspect-ratio:16/10;object-fit:cover;display:block;border:1px solid var(--line)}
        .pd-fam h3{font-family:Archivo,sans-serif;font-size:26px;margin:20px 0 6px;letter-spacing:-.02em}
        .pd-fam p{color:var(--mut);margin:0 0 16px;line-height:1.6}
        .pd-cta{text-align:center;padding:clamp(56px,8vw,96px) 20px;border-top:1px solid var(--line)}
        .pd-cta h2{font-family:Archivo,sans-serif;font-weight:800;font-size:clamp(36px,7vw,68px);letter-spacing:-.03em;margin:14px 0}
        .pd-cta h2 em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;color:${p.acc}}
        .pd-foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:22px clamp(20px,5vw,64px);border-top:1px solid var(--line);color:var(--mut)}
      `}</style>
      <header className="pd-head">
        <a className="pd-mono" href="/">← ReyzzPrjkt</a>
        {p.url ? <a className="pd-mono pd-open" href={p.url} target="_blank" rel="noreferrer">Buka Project ↗</a> : <span className="pd-mono pd-open">{p.status}</span>}
      </header>
      <div className="pd-row pd-mono"><span>{num} / {p.name}</span><span>Project · {p.status || "Live"}</span></div>

      <section className="pd-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pd-icon" src={p.icon} alt="" />
        <p className="pd-name"><span className="pd-chip">{num}</span>{p.name}</p>
        <h1>{p.tagline.split(",")[0]}, <em>{p.tagline.split(",").slice(1).join(",").trim() || "langsung coba."}</em></h1>
        <p className="pd-story">{p.story}</p>
        <div className="pd-btns">
          {p.url ? <a className="pd-btn solid pd-mono" href={p.url} target="_blank" rel="noreferrer">↗ Buka Project</a> : <span className="pd-btn solid pd-mono" aria-disabled="true" style={{opacity:.55,cursor:"not-allowed"}}>🍳 {p.status}</span>}
          <a className="pd-btn pd-mono" href="/#lineup">Project Lain</a>
        </div>
      </section>

      {p.shots.map((s, j) => (
        <div key={s}>
          <div className="pd-row pd-mono"><span>Screenshot terbaru</span><span>{String(j + 1).padStart(2, "0")}</span></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pd-shot" src={s} alt={`${p.name} screenshot ${j + 1}`} />
        </div>
      ))}

      <section className="pd-sec">
        <p className="pd-mono" style={{ color: "var(--mut)" }}>02 / Highlights</p>
        <h2>Apa aja <em>isinya.</em></h2>
        <div className="pd-grid">
          {p.features.map((f, j) => (
            <div className="pd-cell" key={f}>
              <span className="n pd-mono">{String(j + 1).padStart(2, "0")}</span>
              <h3>{f}</h3>
            </div>
          ))}
        </div>
        <p className="pd-mono" style={{ color: "var(--mut)", margin: "44px 0 16px" }}>Stack</p>
        <div className="pd-chips pd-mono">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
      </section>

      <section className="pd-sec" style={{ paddingTop: 0 }}>
        <p className="pd-mono" style={{ color: "var(--mut)" }}>03 / The Family</p>
        <h2>Project <em>lainnya.</em></h2>
        <div className="pd-fam">
          {others.map((o) => (
            <a key={o.slug} href={`/projects/${o.slug}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={o.shots[0]} alt={o.name} />
              <h3>{o.name}</h3>
              <p>{o.tagline}</p>
              <span className="pd-mono">Explore {o.name} ↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="pd-cta">
        <p className="pd-mono" style={{ color: "var(--mut)" }}>Just Do It.</p>
        <h2>{p.url ? <>Cobain <em>{p.name}.</em></> : <>Tungguin <em>{p.name}.</em></>}</h2>
        {p.url ? <a className="pd-btn solid pd-mono" href={p.url} target="_blank" rel="noreferrer">↗ Buka Sekarang</a> : <span className="pd-btn solid pd-mono" aria-disabled="true" style={{opacity:.55,cursor:"not-allowed"}}>🍳 {p.status} — belum dirilis</span>}
      </section>
      <footer className="pd-foot pd-mono"><span>© ReyzzPrjkt</span><span>Tempat gabut yang kepakai</span></footer>
    </main>
  );
}
