"use client";
import { useEffect, useState } from "react";

export const CSS = `
:root{--bg:#f2f1ee;--ink:#101014;--mut:rgba(16,16,20,.62);--line:rgba(16,16,20,.16);--blue:#1659c4;--accent:#2d81ff}
main{font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--ink);min-height:100svh}
main[data-dark="1"]{--bg:#121316;--ink:#f2f1ee;--mut:rgba(242,241,238,.6);--line:rgba(242,241,238,.15);--blue:#74aaff}
.mono{font-family:"Geist Mono",monospace;text-transform:uppercase;letter-spacing:.16em}
header{position:sticky;top:0;z-index:9;background:color-mix(in srgb,var(--bg) 95%,transparent);backdrop-filter:blur(6px);border-bottom:1px solid var(--line);display:flex;align-items:stretch;height:52px}
header .logo{display:flex;align-items:center;gap:12px;padding:0 20px;border-right:1px solid var(--line);text-decoration:none;color:var(--ink)}
header .logo img{width:32px;height:32px;display:block}
main[data-dark="1"] .logo img{filter:invert(1)}
.wordmark{font-family:"Adjust Smile",Archivo,sans-serif;font-size:25px}
.wordmark em{font-family:"Other Hand",cursive;font-style:normal;color:var(--blue);font-size:1.15em;display:inline-block;transform:translateY(.08em)}
header nav{display:flex;align-items:center;gap:26px;margin-left:auto;padding:0 24px}
header nav a{color:var(--ink);text-decoration:none;font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.14em}
header .dl{background:var(--ink);color:var(--bg);display:flex;align-items:center;padding:0 24px;font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.14em;text-decoration:none}
@font-face{font-family:"Adjust Smile";src:url("/fonts/adjust-smile.otf") format("opentype");font-display:swap}
@font-face{font-family:"Other Hand";src:url("/fonts/other-hand.otf") format("opentype");font-display:swap}
.eyebrow{border-top:1px solid var(--line);padding:17px 24px;font-family:"Geist Mono",monospace;font-size:12px;text-transform:uppercase;letter-spacing:.18em}
.eyebrow span{color:var(--mut)}
.sec{padding:48px 24px 72px;max-width:1240px;margin:0 auto}
.sec h1,.sec h2{font-family:Archivo,sans-serif;font-size:clamp(38px,6.5vw,76px);font-weight:800;letter-spacing:-.02em;line-height:1.02;margin:0}
.sec h1 em,.sec h2 em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;color:var(--blue)}
.lead{color:var(--mut);font-size:17px;line-height:1.55;max-width:680px;margin-top:20px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 26px;background:var(--ink);color:var(--bg);border:1px solid var(--ink);cursor:pointer;font-family:"Geist Mono",monospace;font-size:12px;text-transform:uppercase;letter-spacing:.16em;text-decoration:none}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn.line{background:transparent;color:var(--ink);border-color:var(--line)}
.btn.blue{background:var(--blue);border-color:var(--blue);color:#fff}
.grid{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line);margin-top:44px}
.cell{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:26px;text-decoration:none;color:var(--ink);background:transparent;text-align:left;cursor:pointer;font:inherit;width:100%}
.cell .n{font-family:"Geist Mono",monospace;font-size:11px;color:#fff;background:var(--acc,#1659c4);padding:3px 8px;font-weight:700}
.cell h3{font-family:Archivo,sans-serif;font-size:26px;font-weight:800;margin:18px 0 8px;letter-spacing:-.01em}
.cell p{color:var(--mut);line-height:1.55;font-size:15px;margin:0}
.cell .tag{display:inline-block;margin-top:16px;font-family:"Geist Mono",monospace;font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:var(--mut)}
.cell.on{outline:3px solid var(--blue);outline-offset:-3px}
.cell.soon{opacity:.55;cursor:default}
footer{border-top:1px solid var(--line);padding:22px 24px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-family:"Geist Mono",monospace;font-size:11px;text-transform:uppercase;letter-spacing:.14em;color:var(--mut)}
@media(max-width:900px){.grid{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.grid{grid-template-columns:1fr}header nav{display:none}.sec{padding:36px 18px 56px}}
`;

export default function Shell({ children }) {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "dark"); }, []);
  return (
    <main data-dark={dark ? "1" : "0"}>
      <header>
        <a className="logo" href="/"><img src="/rp-logo.svg" alt="" /><span className="wordmark">Reyzz<em>Prjkt</em></span></a>
        <nav><a href="/">Projects</a><a href="/apps">Apps</a><a href="/about">About</a></nav>
        <a className="dl" href="/apps">Apps</a>
      </header>
      {children}
      <footer><span>© 2026 Reyzz Prjkt</span><span>File diproses di browser lu — gak di-upload</span><span>Just Do It.</span></footer>
      <style jsx>{CSS}</style>
    </main>
  );
}
