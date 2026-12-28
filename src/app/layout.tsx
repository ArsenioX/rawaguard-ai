
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Header from "@/components/layout/Header";
import { SimulationProvider } from "@/context/SimulationContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Simulasi Harian | RawaGuard AI",
  description:
    "Prototipe dasbor pemantauan, analisis risiko, dan kesiapsiagaan banjir.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <SimulationProvider>
          <Header />
          <main className="mx-auto max-w-7xl px-4 py-5 md:px-6">{children}</main>
        </SimulationProvider>
      </body>
    </html>
  );
}
