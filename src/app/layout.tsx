import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CloudWise — ABES Cloud Workload Advisor",
  description:
    "Recommend a cloud service model and estimate monthly ABES Cloud costs for a workload.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0b1220] text-[#e8eef7]">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-[#2a3a52] bg-[#121a2b] px-4 py-4 text-center text-sm text-[#9aabc0]">
          CloudWise uses the fictional ABES Cloud rate card. Prices are not real
          cloud-provider prices.
        </footer>
      </body>
    </html>
  );
}
