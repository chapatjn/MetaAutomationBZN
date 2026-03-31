import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Inter is the primary sans-serif used across the dashboard.
// We expose it as a CSS variable so Tailwind's fontFamily config can consume it.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Blue Zones Nicoya — Meta Automation",
    template: "%s | BZN Automation",
  },
  description:
    "Internal social media automation dashboard for Blue Zones Nicoya. " +
    "Schedule and publish Instagram & Facebook content powered by AI.",
  icons: {
    icon: "/favicon.ico",
  },
};

/**
 * Root layout — wraps every page in the app.
 * The `dark` class is added to <html> to activate the dark-first Tailwind
 * theme. Remove it to default to light mode.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans min-h-screen bg-background`}>
        {/* Top gradient bar — brand accent */}
        <div className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-gradient-to-r from-bzn-green via-bzn-teal to-bzn-green-light" />

        {/* Global navigation header */}
        <header className="sticky top-[2px] z-40 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
          <div className="container mx-auto flex h-14 items-center justify-between px-4">
            <div className="flex items-center gap-3">
              {/* Leaf icon placeholder — swap for a real SVG/image */}
              <span className="text-2xl" aria-hidden="true">🌿</span>
              <span className="font-semibold text-sm tracking-wide text-foreground/90">
                Blue Zones Nicoya{" "}
                <span className="text-muted-foreground font-normal">
                  Meta Automation
                </span>
              </span>
            </div>

            <nav className="flex items-center gap-1 text-sm">
              <a
                href="/"
                className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                Dashboard
              </a>
              <a
                href="/upload"
                className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                Upload
              </a>
              <a
                href="/posts"
                className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                Posts
              </a>
            </nav>
          </div>
        </header>

        {/* Page content */}
        <main className="container mx-auto px-4 py-8 animate-fade-in">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-border/50 mt-16 py-6 text-center text-xs text-muted-foreground">
          Blue Zones Nicoya · Nicoya Peninsula, Costa Rica ·{" "}
          <span className="text-bzn-green-light">Powered by AI</span>
        </footer>
      </body>
    </html>
  );
}
