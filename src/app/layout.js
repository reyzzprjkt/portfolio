import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  verification: { google: "sWndfLDyBHt8ac4T3MTdwt9e4Hh9inXJnIcGMcO7uM8" },
  metadataBase: new URL("https://reyzzprjkt.my.id"),
  title: "Rizqi (@reyzzprjkt) — Freelance Vibe Engineer",
  description:
    "Halo, gw Rizqi dari Ngoro, Jombang. Gw suka bikin website yang gak cuma enak dilihat, tapi juga enak dipakai. Sisanya? Just Do It.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    url: "https://reyzzprjkt.my.id",
    siteName: "Rizqi — Freelance Vibe Engineer",
    title: "Rizqi (@reyzzprjkt) — Freelance Vibe Engineer",
    description:
      "Freelance vibe engineer dari Ngoro, Jombang. Bikin website yang gak cuma enak dilihat, tapi juga enak dipakai. Just Do It.",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rizqi (@reyzzprjkt) — Freelance Vibe Engineer",
    description:
      "Freelance vibe engineer dari Ngoro, Jombang. Bikin website yang gak cuma enak dilihat, tapi juga enak dipakai. Just Do It.",
  },
};

// Set the theme before first paint so there is no flash of the wrong mode.
// Stored choice wins; otherwise follow the OS preference.
const themeScript = `(function(){try{var t=localStorage.getItem("rizqi-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.dataset.theme="dark"}else{document.documentElement.dataset.theme="light"}}catch(e){document.documentElement.dataset.theme="light"}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={inter.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
