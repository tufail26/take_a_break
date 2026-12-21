import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const rubik = localFont({
  src: [
    { path: "../fonts/Rubik-Light.ttf", weight: "300", style: "normal" },
    { path: "../fonts/Rubik-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/Rubik-Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/Rubik-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../fonts/Rubik-Bold.ttf", weight: "700", style: "normal" },
    { path: "../fonts/Rubik-ExtraBold.ttf", weight: "800", style: "normal" },
  ],
  variable: "--font-rubik",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Take a Break — Find Travel Buddies & Travel Cheaper Together",
    template: "%s | Take a Break",
  },
  description:
    "Discover curated destinations, join small travel cohorts, bond in group chat, vote on itineraries, and split trip costs together.",
  icons: {
    icon: "/images/favicon.png",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('take-a-break-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={rubik.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans pb-16 md:pb-0">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
