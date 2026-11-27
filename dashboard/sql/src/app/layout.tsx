import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grocery Sales & Revenue Performance Analysis",
  description: "Executive Business Intelligence Dashboard — Grocery Sales Dataset (2018)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="antialiased bg-[#090d16] text-slate-100 selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}
