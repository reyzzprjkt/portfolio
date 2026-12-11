import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "Rizqi (@reyzzprjkt) — Freelance Vibe Engineer",
  description:
    "Halo, gw Rizqi — freelance vibe engineer dari Ngoro, Jombang. Gw suka desain dan bangun website yang terasa hidup, detail, dan enak dipakai. Just Do It.",
  icons: {
    icon: "/favicon.svg",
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
