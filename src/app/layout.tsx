import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Funding Intelligence | Version.0 Labs",
  description:
    "Startup funding analytics platform. 54,294 companies across 113 countries. Data warehouse, ML pipeline, interactive visualizations and AI-powered analysis.",
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "Funding Intelligence | Version.0 Labs",
    description: "Startup funding analytics across 54K companies. Classification, clustering, OLAP and a Gemini-powered analyst.",
    url: "https://funding.vzerolabs.ai",
    siteName: "Version.0 Labs",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Funding Intelligence | Version.0 Labs",
    description: "Startup funding analytics across 54K companies. Classification, clustering, OLAP and a Gemini-powered analyst.",
  },
  metadataBase: new URL("https://funding.vzerolabs.ai"),
  keywords: [
    "startup funding", "venture capital analytics", "crunchbase analysis",
    "startup prediction", "funding intelligence", "data warehouse",
    "machine learning", "OLAP", "business intelligence",
  ],
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "Funding Intelligence",
              "description": "Startup funding analytics platform analyzing 54,294 companies across 113 countries",
              "url": "https://funding.vzerolabs.ai",
              "applicationCategory": "BusinessApplication",
              "creator": {
                "@type": "Organization",
                "name": "Version.0 Labs",
                "url": "https://vzerolabs.ai"
              },
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              }
            }),
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <Navbar />
        <main className="flex-1 pt-[68px]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
