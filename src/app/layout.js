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
  title: "ReyzzPrjkt",
  description:
    "Selamat datang di tempat gabut saya. Dari sebuah ide gabut — iseng-iseng berhadiah, lama-lama jadi beneran. Sisanya? Just Do It.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "1024x1024" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    url: "https://reyzzprjkt.my.id",
    siteName: "ReyzzPrjkt",
    title: "ReyzzPrjkt",
    description:
      "Dari sebuah ide gabut — iseng-iseng berhadiah, lama-lama jadi beneran. Just Do It.",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "ReyzzPrjkt",
    description:
      "Dari sebuah ide gabut — iseng-iseng berhadiah, lama-lama jadi beneran. Just Do It.",
  },
};

// Set the theme before first paint so there is no flash of the wrong mode.
// Stored choice wins; otherwise follow the OS preference.
const themeScript = `(function(){try{var t=localStorage.getItem("rizqi-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.dataset.theme="dark"}else{document.documentElement.dataset.theme="light"}}catch(e){document.documentElement.dataset.theme="light"}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700;800;900&family=Instrument+Serif:ital@1&family=Inter:wght@400;500;600&family=Geist+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
