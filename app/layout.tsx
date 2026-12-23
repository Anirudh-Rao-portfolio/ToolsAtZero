import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-playfair-display",
  display: "swap",
});


export const metadata: Metadata = {
  title: {
    default: "ToolsAtZero | Free Online Tools for PDF, Images, Text & Dev",
    template: "%s | ToolsAtZero",
  },
  description:
    "Free online utilities for PDFs, images, text, calculators, and developer workflows. Local browser processing wherever supported — no unnecessary file uploads.",
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
  keywords: [
    "free online tools",
    "developer tools",
    "free pdf tools",
    "free image tools",
    "free text tools",
    "client-side tools",
    "privacy first tools",
    "browser based tools",
    "no upload tools",
    "offline tools",
    "JSON formatter",
    "Base64 encoder",
    "PDF compressor",
    "PDF merger",
    "case converter",
    "hash generator",
    "JWT decoder",
    "image compressor",
    "image resizer",
    "word counter",
    "CSV to JSON",
    "free AI tools",
    "local AI processing",
    "100% client side",
    "zero server upload",
    "ToolsAtZero",
  ],
  metadataBase: new URL("https://toolsatzero.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "ToolsAtZero",
    title: "ToolsAtZero | Free Online Tools for PDF, Images, Text & Dev",
    description:
      "Free online utilities with local browser processing wherever supported — no unnecessary file uploads.",
    images: [
      {
        url: "https://toolsatzero.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "ToolsAtZero — Privacy-First Online Tools",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolsAtZero | Free Online Tools for PDF, Images, Text & Dev",
    description:
      "Free online utilities with local browser processing wherever supported — no unnecessary file uploads.",
    images: ["https://toolsatzero.com/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },

};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${playfairDisplay.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-BG3D5ERQ9T"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-BG3D5ERQ9T');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": "https://toolsatzero.com/#organization",
              name: "ToolsAtZero",
              url: "https://toolsatzero.com",
              description:
                "Free online tools for PDF, images, documents, calculators, and developer workflows. Local browser processing wherever supported — no unnecessary file uploads.",
            }),
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased" suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-accent focus:text-black focus:px-4 focus:py-2 focus:border-2 focus:border-black focus:font-mono focus:text-xs focus:font-bold"
        >
          Skip to main content
        </a>
        <Header />
        <div id="main-content" tabIndex={-1} className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 focus:outline-none">
          {children}
        </div>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
