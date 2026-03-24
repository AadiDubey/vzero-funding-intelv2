import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Funding Intelligence | VZero Labs",
  description:
    "Global startup funding data, analyzed. Explore trends, predict outcomes, and discover patterns across 54,000+ companies.",
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "Funding Intelligence | VZero Labs",
    description: "Global startup funding data, analyzed.",
    url: "https://funding.vzerolabs.ai",
    siteName: "VZero Labs",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <Navbar />
        <main className="flex-1 pt-[68px]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
