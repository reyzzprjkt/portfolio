"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Bookmark,
  Facebook,
  FolderGit2,
  Github,
  Heart,
  Home,
  Image as ImageIcon,
  Instagram,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  MoreHorizontal,
  Music2,
  Pin,
  Repeat2,
  Search,
  Share,
  Smile,
  Sparkles,
  Star,
  Sun,
  User,
  X,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import HeroBanner from "@/components/HeroBanner";

const GITHUB_URL = "https://github.com/reyzzprjkt";
const EMAIL = "reyzzprjkt@gmail.com";
const MACOS_URL = "https://macos.reyzzprjkt.my.id";
const WINDOWS_URL = "https://windows.reyzzprjkt.my.id";
const REPO_URL = "https://github.com/kuldeeprajput-dev/macos-portfolio";

const SOCIALS = [
  { label: "instagram.com/rezzzackrmn", short: "Instagram", href: "https://instagram.com/rezzzackrmn", icon: Instagram },
  { label: "facebook.com/rizqiwoii27", short: "Facebook", href: "https://facebook.com/rizqiwoii27", icon: Facebook },
  { label: "tiktok.com/@reyzzprjkt", short: "TikTok", href: "https://tiktok.com/@reyzzprjkt", icon: Music2 },
];

const BIO =
  "Halo, gw Rizqi — freelance vibe engineer dari Ngoro, Jombang. Gw suka desain dan bangun website yang terasa hidup, detail, dan enak dipakai — yang bikin orang berhenti sebentar buat bilang, 'eh, ini keren juga.' Prinsipnya simpel: Just Do It.";

const SKILLS = [
  "Next.js",
  "React",
  "Tailwind CSS",
  "JavaScript",
  "Zustand",
  "GSAP",
  "GitHub",
  "Vercel",
];

const REPO = {
  owner: "kuldeeprajput-dev",
  name: "macos-portfolio",
  description:
    "Portfolio developer bertema macOS yang responsif, dengan 25+ aplikasi interaktif dan pengalaman desktop yang realistis di browser.",
  language: "JavaScript",
  href: REPO_URL,
};

const POSTS = [
  {
    id: "macos",
    kind: "pinned",
    author: "Rizqi",
    handle: "@reyzzprjkt",
    time: "Pinned",
    text: "macOS, tapi di browser. Desktop-nya beneran bisa dipakai — buka jendela, geser-geser, atur-atur — dan pas dibuka di HP berubah jadi pengalaman iOS. Cobain sendiri 👇 #NextJS #React",
    link: { label: "macos.reyzzprjkt.my.id", href: MACOS_URL },
    image: "/projects/macos.jpg",
    alt: "Screenshot macOS Portfolio — desktop macOS di browser dengan jendela Safari terbuka",
    searchText: "macos portfolio next.js react tailwind javascript live",
  },
  {
    id: "windows",
    kind: "post",
    author: "Rizqi",
    handle: "@reyzzprjkt",
    time: "Live",
    text: "Windows 11, tapi di browser. Taskbar tengah, Start menu, Settings beneran — boot sampai desktop-nya berasa Windows asli. Cobain sendiri 👇 #NextJS #React",
    link: { label: "windows.reyzzprjkt.my.id", href: WINDOWS_URL },
    image: "/projects/windows.jpg",
    alt: "Screenshot Windows Portfolio — desktop Windows 11 di browser",
    searchText: "windows portfolio next.js react tailwind javascript live",
  },
];

const FALLBACK_REPOST = {
  id: "repost-kuldeeprajput-dev-macos-portfolio",
  kind: "repost",
  author: "kuldeeprajput-dev",
  handle: "@kuldeeprajput-dev",
  time: "GitHub",
  text: "Repo yang jadi referensi awal gw belajar bikin pengalaman desktop di browser. Respect 🙏",
  repo: REPO,
  searchText: "kuldeeprajput macos-portfolio github fork repost javascript",
};

/* Map a GitHub API repo to the card shape used on this page. */
function mapRepo(r) {
  return {
    owner: r.owner?.login || "",
    name: r.name,
    description: r.description || "",
    language: r.language || "—",
    href: r.html_url,
    stars: r.stargazers_count,
  };
}

function forkToPost(r) {
  const repo = mapRepo(r);
  return {
    id: `repost-${repo.owner}-${repo.name}`,
    kind: "repost",
    author: repo.owner,
    handle: `@${repo.owner}`,
    time: "GitHub",
    text: "Repo yang gw fork di GitHub.",
    repo,
    searchText: `${repo.owner} ${repo.name} github fork repost ${repo.language}`.toLowerCase(),
  };
}

const TABS = [
  { id: "posts", label: "Posts" },
  { id: "media", label: "Media" },
  { id: "likes", label: "Likes" },
];

function loadSet(key) {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveSet(key, set) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch {
    /* private mode etc. — state still works for the session */
  }
}

/* ------------------------------------------------------------------ */
/*  Repo card — used for the repost (his fork) and Likes (his star).  */
/* ------------------------------------------------------------------ */
function RepoCard({ repo, starred = false }) {
  return (
    <a
      href={repo.href}
      target="_blank"
      rel="noreferrer"
      className="post-hover block rounded-2xl border border-line p-4"
    >
      <span className="flex items-center gap-2 text-[15px]">
        <Github size={18} aria-hidden />
        <span className="min-w-0 truncate">
          <span className="text-muted">{repo.owner} / </span>
          <span className="font-bold">{repo.name}</span>
        </span>
        {starred && (
          <Star size={17} className="ml-auto shrink-0 fill-current" aria-label="Di-star oleh Rizqi" />
        )}
      </span>
      {repo.description && (
        <span className="mt-1.5 block text-[15px] leading-snug text-muted">
          {repo.description}
        </span>
      )}
      <span className="mt-2.5 flex items-center gap-3 text-[13px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-faint" aria-hidden />
          {repo.language}
        </span>
        {typeof repo.stars === "number" && (
          <span className="flex items-center gap-1">
            <Star size={13} aria-hidden />
            {repo.stars.toLocaleString("id-ID")}
          </span>
        )}
      </span>
    </a>
  );
}

/* ------------------------------------------------------------------ */
/*  Post action row — like / repost / bookmark persist locally,       */
/*  counts start at 0, nothing is faked.                              */
/* ------------------------------------------------------------------ */
function PostActions({ post, liked, bookmarked, reposted, onToggle, onShare }) {
  const [pop, setPop] = useState(false);
  const btn =
    "flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2 text-[13px] text-muted transition-colors hover:bg-hoverwash hover:text-ink";
  return (
    <div className="-ml-2 mt-1 flex max-w-[440px] items-center justify-between">
      <a
        href={`mailto:${EMAIL}?subject=${encodeURIComponent(`Re: ${post.id === "macos" ? "macOS Portfolio" : post.id === "windows" ? "Windows Portfolio" : "macos-portfolio repo"}`)}`}
        className={btn}
        aria-label="Balas via email"
      >
        <MessageCircle size={18} />
      </a>
      <button
        type="button"
        className={`${btn} ${reposted ? "font-bold text-ink" : ""}`}
        aria-pressed={reposted}
        aria-label={reposted ? "Batalkan repost" : "Repost"}
        onClick={() => onToggle("reposts", post.id)}
      >
        <Repeat2 size={19} strokeWidth={reposted ? 2.75 : 2} />
        {reposted && <span>1</span>}
      </button>
      <button
        type="button"
        className={`${btn} ${liked ? "font-bold text-ink" : ""}`}
        aria-pressed={liked}
        aria-label={liked ? "Batalkan like" : "Like"}
        onClick={() => {
          if (!liked) {
            setPop(true);
            setTimeout(() => setPop(false), 400);
          }
          onToggle("likes", post.id);
        }}
      >
        <Heart
          size={18}
          className={`${liked ? "fill-current" : ""} ${pop ? "heart-pop" : ""}`}
        />
        {liked && <span>1</span>}
      </button>
      <span className={`${btn} cursor-default hover:bg-transparent`} aria-hidden>
        <BarChart3 size={18} />
      </span>
      <span className="flex items-center">
        <button
          type="button"
          className={`${btn} ${bookmarked ? "text-ink" : ""}`}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? "Hapus bookmark" : "Bookmark"}
          onClick={() => onToggle("bookmarks", post.id)}
        >
          <Bookmark size={18} className={bookmarked ? "fill-current" : ""} />
        </button>
        <button
          type="button"
          className={btn}
          aria-label="Bagikan post ini"
          onClick={() => onShare(post)}
        >
          <Share size={18} />
        </button>
      </span>
    </div>
  );
}

function Post({ post, actions }) {
  return (
    <article className="post-hover border-b border-line px-4 py-3">
      {post.kind === "pinned" && (
        <p className="mb-1 ml-9 flex items-center gap-2 text-[13px] font-bold text-muted">
          <Pin size={14} className="fill-current" aria-hidden /> Pinned
        </p>
      )}
      {post.kind === "repost" && (
        <p className="mb-1 ml-9 flex items-center gap-2 text-[13px] font-bold text-muted">
          <Repeat2 size={15} aria-hidden /> Rizqi reposted
        </p>
      )}
      <div className="flex gap-3">
        {post.kind === "repost" ? (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface2 text-ink">
            <Github size={20} aria-hidden />
          </span>
        ) : (
          <Avatar className="h-10 w-10 shrink-0 rounded-full object-cover" />
        )}
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-1.5 text-[15px]">
            <span className="font-bold">{post.author}</span>
            <span className="truncate text-muted">{post.handle}</span>
            <span className="text-muted" aria-hidden>
              ·
            </span>
            <span className="text-muted">{post.time}</span>
          </p>
          <p className="mt-0.5 whitespace-pre-wrap text-[15px] leading-snug">
            {post.text}
          </p>
          {post.link && (
            <a
              href={post.link.href}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block break-all text-[15px] font-medium underline decoration-faint underline-offset-2 hover:decoration-ink"
            >
              {post.link.label}
            </a>
          )}
          {post.image && (
            <div className="mt-3 overflow-hidden rounded-2xl border border-line">
              {/* Colour screenshot on purpose — monochrome is the template only. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.image}
                alt={post.alt}
                className="aspect-[16/10] w-full object-cover"
                loading="lazy"
              />
            </div>
          )}
          {post.repo && (
            <div className="mt-3">
              <RepoCard repo={post.repo} />
            </div>
          )}
          <PostActions post={post} {...actions} />
        </div>
      </div>
    </article>
  );
}

export default function Page() {
  const [theme, setTheme] = useState("light");
  const [tab, setTab] = useState("posts");
  const [query, setQuery] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);
  const [likes, setLikes] = useState(() => new Set());
  const [bookmarks, setBookmarks] = useState(() => new Set());
  const [reposts, setReposts] = useState(() => new Set());
  const [toast, setToast] = useState("");
  const [starredRepos, setStarredRepos] = useState([REPO]);
  const [repostPosts, setRepostPosts] = useState([FALLBACK_REPOST]);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [skillsFlash, setSkillsFlash] = useState(false);
  const skillsRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    setLikes(loadSet("rizqi-x-likes"));
    setBookmarks(loadSet("rizqi-x-bookmarks"));
    setReposts(loadSet("rizqi-x-reposts"));
  }, []);

  /* Likes = repos Rizqi starred, Reposts = repos he forked.
     Pulled live from the public GitHub API (no token needed), cached
     for an hour in localStorage; the hardcoded repo above is the
     fallback if GitHub is unreachable or rate-limited. */
  useEffect(() => {
    const KEY = "rizqi-github-activity";
    const apply = (data) => {
      if (Array.isArray(data.starred) && data.starred.length) {
        setStarredRepos(data.starred);
      }
      if (Array.isArray(data.forks)) {
        setRepostPosts(data.forks);
      }
    };
    try {
      const cached = JSON.parse(localStorage.getItem(KEY) || "null");
      if (cached && Date.now() - cached.at < 60 * 60 * 1000) {
        apply(cached);
        return;
      }
    } catch {
      /* ignore */
    }
    (async () => {
      try {
        const [starredRes, reposRes] = await Promise.all([
          fetch("https://api.github.com/users/reyzzprjkt/starred?per_page=30"),
          fetch("https://api.github.com/users/reyzzprjkt/repos?per_page=100&sort=created&direction=desc"),
        ]);
        if (!starredRes.ok || !reposRes.ok) return;
        const [starredJson, reposJson] = await Promise.all([
          starredRes.json(),
          reposRes.json(),
        ]);
        const data = {
          at: Date.now(),
          starred: starredJson.map(mapRepo),
          forks: reposJson.filter((r) => r.fork).map(forkToPost),
        };
        apply(data);
        try {
          localStorage.setItem(KEY, JSON.stringify(data));
        } catch {
          /* ignore */
        }
      } catch {
        /* offline / rate-limited: keep fallback */
      }
    })();
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("rizqi-theme", next);
    } catch {
      /* ignore */
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  };

  const toggleIn = (kind, id) => {
    const map = {
      likes: [likes, setLikes, "rizqi-x-likes"],
      bookmarks: [bookmarks, setBookmarks, "rizqi-x-bookmarks"],
      reposts: [reposts, setReposts, "rizqi-x-reposts"],
    };
    const [set, setter, key] = map[kind];
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setter(next);
    saveSet(key, next);
    if (kind === "bookmarks") {
      showToast(next.has(id) ? "Ditambahin ke bookmark" : "Bookmark dihapus");
    }
  };

  const sharePost = async (post) => {
    const url = post.link?.href || post.repo?.href || window.location.href;
    const data = { title: "Rizqi — Freelance Vibe Engineer", url };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      throw new Error("no share api");
    } catch (err) {
      if (err && err.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        showToast("Link disalin");
      } catch {
        showToast(url);
      }
    }
  };

  const allPosts = useMemo(
    () => [...POSTS, ...repostPosts],
    [repostPosts],
  );

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allPosts;
    return allPosts.filter((p) =>
      `${p.author} ${p.text} ${p.searchText}`.toLowerCase().includes(q),
    );
  }, [query, allPosts]);

  const goTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const goPosts = () => {
    setTab("posts");
    document.getElementById("feed-tabs")?.scrollIntoView({ behavior: "smooth" });
  };
  const goSkills = () => {
    if (skillsRef.current && window.innerWidth >= 1024) {
      skillsRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      setSkillsFlash(true);
      setTimeout(() => setSkillsFlash(false), 1400);
    } else {
      setQuery("Next.js");
      setTab("posts");
      showToast("Tech stack gw: " + SKILLS.join(", "));
    }
  };

  const navItems = [
    { label: "Home", icon: Home, active: tab === "posts" && !query, onClick: () => { setQuery(""); setTab("posts"); goTop(); } },
    { label: "Projects", icon: FolderGit2, active: false, onClick: goPosts },
    { label: "Skills", icon: Sparkles, active: false, onClick: goSkills },
    { label: "Contact", icon: Mail, active: false, href: `mailto:${EMAIL}` },
    { label: "Profile", icon: User, active: false, onClick: goTop },
  ];

  const searchBox = (id) => (
    <div className="relative">
      <Search
        size={18}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setTab("posts");
        }}
        placeholder="Search posts"
        aria-label="Cari post"
        className="h-11 w-full rounded-full border border-transparent bg-surface2 pl-11 pr-11 text-[15px] text-ink outline-none placeholder:text-muted focus:border-linestrong focus:bg-canvas"
      />
      {query && (
        <button
          type="button"
          aria-label="Bersihkan pencarian"
          onClick={() => setQuery("")}
          className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-accentink"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1265px] justify-center">
      {/* ---------- Left sidebar (desktop / tablet) ---------- */}
      <header className="sticky top-0 hidden h-screen w-[88px] shrink-0 flex-col px-2 py-1 md:flex xl:w-[275px] xl:px-3">
        <button
          type="button"
          onClick={goTop}
          aria-label="Rizqi — ke atas"
          className="flex h-[52px] w-[52px] items-center justify-center self-center rounded-full text-[28px] font-black leading-none transition-colors hover:bg-hoverwash xl:self-start"
        >
          R
        </button>
        <nav aria-label="Utama" className="mt-1 flex flex-col items-center gap-1 xl:items-stretch">
          {navItems.map((item) => {
            const Icon = item.icon;
            const cls = `flex min-h-[52px] w-fit items-center gap-5 rounded-full p-3 text-xl transition-colors hover:bg-hoverwash xl:pr-7 ${
              item.active ? "font-extrabold" : ""
            }`;
            const inner = (
              <>
                <Icon size={26} strokeWidth={item.active ? 2.6 : 2} aria-hidden />
                <span className="hidden xl:inline">{item.label}</span>
              </>
            );
            return item.href ? (
              <a key={item.label} href={item.href} className={cls} aria-label={item.label}>
                {inner}
              </a>
            ) : (
              <button key={item.label} type="button" onClick={item.onClick} className={cls} aria-label={item.label}>
                {inner}
              </button>
            );
          })}
        </nav>
        <a
          href={`mailto:${EMAIL}`}
          className="mt-4 flex h-[52px] w-[52px] items-center justify-center self-center rounded-full bg-accent text-[17px] font-bold text-accentink transition-opacity hover:opacity-85 xl:w-[90%] xl:self-start"
          aria-label="Say Hello via email"
        >
          <Mail size={22} className="xl:hidden" aria-hidden />
          <span className="hidden xl:inline">Say Hello</span>
        </a>
        <button
          type="button"
          onClick={goTop}
          className="mb-3 mt-auto flex min-h-[64px] items-center gap-3 self-center rounded-full p-3 transition-colors hover:bg-hoverwash xl:w-full xl:self-stretch"
          aria-label="Profil Rizqi"
        >
          <Avatar className="h-10 w-10 shrink-0 rounded-full object-cover" />
          <span className="hidden min-w-0 flex-1 text-left leading-tight xl:block">
            <span className="block truncate text-[15px] font-bold">Rizqi</span>
            <span className="block truncate text-[15px] text-muted">@reyzzprjkt</span>
          </span>
          <MoreHorizontal size={19} className="hidden shrink-0 xl:block" aria-hidden />
        </button>
      </header>

      {/* ---------- Centre feed column ---------- */}
      <main className="min-w-0 w-full max-w-[600px] flex-1 border-line pb-20 sm:border-x md:pb-0">
        {/* Header */}
        <div className="glassbar sticky top-0 z-30 flex h-[53px] items-center gap-6 px-4">
          <button
            type="button"
            onClick={goTop}
            aria-label="Kembali ke atas"
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-hoverwash"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <h1 className="truncate text-xl font-extrabold">Rizqi</h1>
            <p className="text-[13px] text-muted">{allPosts.length} posts</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Mode terang" : "Mode gelap"}
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-hoverwash"
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        {mobileSearch && (
          <div className="border-b border-line p-3 md:hidden">{searchBox("search-mobile")}</div>
        )}

        {/* Cover + avatar */}
        <div className="relative">
          <div className="aspect-[3/1] w-full overflow-hidden">
            <HeroBanner />
          </div>
          <div className="flex items-start justify-between px-4">
            <Avatar className="-mt-12 h-24 w-24 shrink-0 rounded-full object-cover ring-4 ring-canvas sm:-mt-16 sm:h-[133px] sm:w-[133px]" />
            <a
              href={`mailto:${EMAIL}`}
              className="mt-3 flex min-h-11 items-center rounded-full border border-linestrong px-5 text-[15px] font-bold transition-colors hover:bg-hoverwash"
            >
              Say Hello
            </a>
          </div>
        </div>

        {/* Profile info */}
        <section className="px-4 pb-4 pt-1" aria-label="Profil">
          <h2 className="text-xl font-extrabold leading-tight">Rizqi</h2>
          <p className="text-[15px] text-muted">@reyzzprjkt</p>
          <p className="mt-3 text-[15px] leading-snug">{BIO}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted">
            <span className="flex items-center gap-1">
              <MapPin size={17} aria-hidden /> Ngoro, Jombang — Jawa Timur
            </span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 font-medium text-ink underline decoration-faint underline-offset-2 hover:decoration-ink"
            >
              <Github size={17} aria-hidden /> GitHub
            </a>
            {SOCIALS.map((s) => (
              <a
                key={s.short}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${s.short} Rizqi`}
                className="flex items-center gap-1 font-medium text-ink underline decoration-faint underline-offset-2 hover:decoration-ink"
              >
                <s.icon size={17} aria-hidden /> {s.short}
              </a>
            ))}
          </p>
          <p className="mt-3 flex gap-5 text-[15px] text-muted">
            <span>
              <strong className="text-ink">2</strong> Projects
            </span>
            <span>
              <strong className="text-ink">8</strong> Skills
            </span>
          </p>
        </section>

        {/* Compose -> email */}
        <div className="flex gap-3 border-y border-line px-4 py-3">
          <Avatar className="h-10 w-10 shrink-0 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <a
              href={`mailto:${EMAIL}`}
              className="block py-2 text-xl text-muted"
              aria-label="Kirim email ke Rizqi"
            >
              What&apos;s happening?!
            </a>
            <div className="mt-1 flex items-center justify-between border-t border-line pt-2">
              <span className="flex text-muted" aria-hidden>
                <span className="flex h-9 w-9 items-center justify-center rounded-full">
                  <ImageIcon size={18} />
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full">
                  <Smile size={18} />
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full">
                  <Sparkles size={18} />
                </span>
              </span>
              <a
                href={`mailto:${EMAIL}`}
                className="flex min-h-11 items-center rounded-full bg-accent px-5 text-[15px] font-bold text-accentink transition-opacity hover:opacity-85"
              >
                Say Hello
              </a>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          id="feed-tabs"
          role="tablist"
          aria-label="Bagian profil"
          className="glassbar sticky top-[53px] z-20 flex border-b border-line"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className="post-hover relative flex h-[53px] flex-1 items-center justify-center text-[15px]"
            >
              <span className={tab === t.id ? "font-extrabold text-ink" : "font-medium text-muted"}>
                {t.label}
              </span>
              {tab === t.id && (
                <span className="absolute bottom-0 h-1 w-14 rounded-full bg-accent" aria-hidden />
              )}
            </button>
          ))}
        </div>

        {/* Tab panels */}
        <div key={tab} className="tab-in">
          {tab === "posts" && (
            <section aria-label="Posts">
              {filteredPosts.length === 0 ? (
                <div className="px-8 py-12">
                  <p className="text-[31px] font-extrabold leading-tight">
                    No results for &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-2 text-[15px] text-muted">
                    Coba kata lain, misalnya &ldquo;macOS&rdquo; atau &ldquo;Windows&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-5 flex min-h-11 items-center rounded-full bg-accent px-5 text-[15px] font-bold text-accentink"
                  >
                    Tampilkan semua post
                  </button>
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <Post
                    key={post.id}
                    post={post}
                    actions={{
                      liked: likes.has(post.id),
                      bookmarked: bookmarks.has(post.id),
                      reposted: reposts.has(post.id),
                      onToggle: toggleIn,
                      onShare: sharePost,
                    }}
                  />
                ))
              )}
            </section>
          )}

          {tab === "media" && (
            <section aria-label="Media" className="grid grid-cols-3 gap-0.5">
              <a href={MACOS_URL} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/projects/macos.jpg" alt="Screenshot macOS Portfolio" className="h-full w-full object-cover transition-opacity hover:opacity-85" loading="lazy" />
              </a>
              <a href={WINDOWS_URL} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/projects/windows.jpg" alt="Screenshot Windows Portfolio" className="h-full w-full object-cover transition-opacity hover:opacity-85" loading="lazy" />
              </a>
              <div className="aspect-square overflow-hidden">
                <Avatar className="h-full w-full object-cover" />
              </div>
              <div className="aspect-square overflow-hidden">
                <HeroBanner />
              </div>
            </section>
          )}

          {tab === "likes" && (
            <section aria-label="Likes" className="pb-6">
              <p className="flex items-center gap-2 px-4 py-3 text-[15px] text-muted">
                <Star size={17} className="fill-current text-ink" aria-hidden />
                Repo yang gw kasih star di GitHub.
              </p>
              <div className="flex flex-col gap-3 px-4">
                {starredRepos.map((repo) => (
                  <RepoCard key={`${repo.owner}/${repo.name}`} repo={repo} starred />
                ))}
              </div>
            </section>
          )}
        </div>

        <footer className="px-4 py-8 text-center text-[13px] text-muted">
          <p>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="font-medium text-ink underline decoration-faint underline-offset-2">
              GitHub
            </a>
            {SOCIALS.map((s) => (
              <span key={s.short}>
                {" · "}
                <a href={s.href} target="_blank" rel="noreferrer" className="font-medium text-ink underline decoration-faint underline-offset-2">
                  {s.short}
                </a>
              </span>
            ))}
            {" · "}
            <a href={`mailto:${EMAIL}`} className="font-medium text-ink underline decoration-faint underline-offset-2">
              Email
            </a>
          </p>
          <p className="mt-2">© 2026 Rizqi — Just Do It.</p>
        </footer>
      </main>

      {/* ---------- Right sidebar (desktop) ---------- */}
      <aside className="sticky top-0 hidden h-screen w-[320px] shrink-0 overflow-y-auto px-5 py-2 lg:block xl:w-[350px] xl:px-6">
        {searchBox("search-desktop")}

        <section
          ref={skillsRef}
          aria-label="Tech stack"
          className={`mt-4 rounded-2xl bg-surface2 pt-3 transition-shadow ${skillsFlash ? "skills-flash" : ""}`}
        >
          <h2 className="px-4 text-xl font-extrabold">What&apos;s happening</h2>
          <p className="px-4 pb-1 text-[13px] text-muted">Tech stack yang gw pakai</p>
          <ul>
            {(showAllSkills ? SKILLS : SKILLS.slice(0, 5)).map((skill) => (
              <li key={skill}>
                <button
                  type="button"
                  onClick={() => {
                    setQuery(skill.replace(" CSS", ""));
                    setTab("posts");
                  }}
                  className="post-hover flex min-h-11 w-full flex-col justify-center px-4 py-2 text-left"
                >
                  <span className="text-[13px] text-muted">Tech Stack</span>
                  <span className="text-[15px] font-bold leading-snug">{skill}</span>
                  <span className="text-[13px] text-muted">dipakai di project gw</span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setShowAllSkills((v) => !v)}
            className="post-hover flex min-h-11 w-full items-center rounded-b-2xl px-4 text-[15px] font-medium underline decoration-faint underline-offset-2"
          >
            {showAllSkills ? "Show less" : "Show more"}
          </button>
        </section>

        <section aria-label="Project unggulan" className="mt-4 overflow-hidden rounded-2xl bg-surface2">
          <h2 className="px-4 pt-3 text-xl font-extrabold">Featured project</h2>
          <a href={MACOS_URL} target="_blank" rel="noreferrer" className="post-hover block px-4 pb-4 pt-3">
            <span className="block overflow-hidden rounded-2xl border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/projects/macos.jpg"
                alt="Screenshot macOS Portfolio"
                className="aspect-[16/9] w-full object-cover"
                loading="lazy"
              />
            </span>
            <span className="mt-3 flex items-center gap-2 text-[15px] font-bold">
              macOS Portfolio
              <span className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
                <span className="h-2 w-2 rounded-full bg-ink" aria-hidden /> Live
              </span>
            </span>
            <span className="mt-0.5 block text-[13px] text-muted">
              macos.reyzzprjkt.my.id
            </span>
          </a>
        </section>

        <p className="px-4 py-4 text-[13px] leading-relaxed text-muted">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:underline">
            GitHub
          </a>
          {SOCIALS.map((s) => (
            <span key={s.short}>
              {" · "}
              <a href={s.href} target="_blank" rel="noreferrer" className="hover:underline">
                {s.short}
              </a>
            </span>
          ))}
          {" · "}
          <a href={`mailto:${EMAIL}`} className="hover:underline">
            Email
          </a>
          <br />© 2026 Rizqi
        </p>
      </aside>

      {/* ---------- Bottom nav (mobile) ---------- */}
      <nav
        aria-label="Utama"
        className="glassbar fixed inset-x-0 bottom-0 z-40 flex border-t border-line md:hidden"
      >
        <button
          type="button"
          onClick={() => { setTab("posts"); goTop(); }}
          aria-label="Home"
          className="flex min-h-[52px] flex-1 items-center justify-center"
        >
          <Home size={26} strokeWidth={2.6} />
        </button>
        <button
          type="button"
          onClick={() => setMobileSearch((v) => !v)}
          aria-label="Cari post"
          aria-expanded={mobileSearch}
          className="flex min-h-[52px] flex-1 items-center justify-center"
        >
          <Search size={26} />
        </button>
        <a
          href={`mailto:${EMAIL}`}
          aria-label="Email"
          className="flex min-h-[52px] flex-1 items-center justify-center"
        >
          <Mail size={26} />
        </a>
        <button
          type="button"
          onClick={goTop}
          aria-label="Profil"
          className="flex min-h-[52px] flex-1 items-center justify-center"
        >
          <Avatar className="h-7 w-7 rounded-full object-cover ring-2 ring-ink" />
        </button>
      </nav>

      {toast && (
        <div
          role="status"
          className="toast-in fixed bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-xl bg-accent px-5 py-3 text-[15px] text-accentink shadow-lg md:bottom-8"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
