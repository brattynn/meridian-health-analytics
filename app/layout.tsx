import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Meridian Health Network — Operations Analytics",
  description:
    "A synthetic hospital-network operations analytics dashboard: ER wait times, 30-day readmissions, cost per case, and site benchmarking, with every chart backed by a visible SQL query.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--page-plane)] text-[var(--text-primary)]">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
        <footer className="border-t border-[var(--gridline)] px-6 py-6 text-center text-xs text-[var(--text-muted)]">
          All data is synthetically generated for portfolio/demo purposes — no real patient or hospital data.
        </footer>
      </body>
    </html>
  );
}
