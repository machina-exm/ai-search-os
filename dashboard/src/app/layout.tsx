import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import "@/styles/globals.css";
import { Toaster } from "@/components/base/toast/toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  axes: ["opsz"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-source",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Search OS Control Center · RankSignal Studio",
  description:
    "One screen to run an AI search agency: win clients, ship Google and AI search work as pull requests, and scale to 20+ retainers with one operator.",
};

/**
 * Applies the saved theme before the first paint, so a dark-mode reload never
 * flashes light. ThemeToggle reads the same key (`boardui:theme`).
 */
const THEME_SCRIPT = `try{if(localStorage.getItem("boardui:theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="h-full bg-background-full font-sans text-text-primary">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
