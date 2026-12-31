import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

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
    "Recommend a cloud service model and deployment model, estimate monthly ABES Cloud costs, and simulate 24-hour elasticity.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${fraunces.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#f6f1e7] text-[#231f1a] selection:bg-[#f3e4d2] selection:text-[#7c471a]">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
          {children}
        </main>
        <footer className="border-t border-[#d9ccb6] bg-[#efe7d8]/80 px-4 py-6 text-sm text-[#695e4f]">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <p>
              <span className="font-semibold text-[#231f1a]">CloudWise</span> ·
              ABES Cloud FinOps &amp; Architecture Advisor (Problem 2)
            </p>
            <p className="text-xs">
              All rates are simulated from the fictional ABES Cloud rate card —
              no real provider charges apply.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
