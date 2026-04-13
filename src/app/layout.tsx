import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ParticleNetwork } from "@/components/animated/ParticleNetwork";
import { MouseSpotlight } from "@/components/effects/MouseSpotlight";
import { ShaderBackground } from "@/components/effects/ShaderBackground";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: '%s | Culture Minds 360',
    default: 'Culture Minds 360 - Intelligence Platform',
  },
  description: "The advanced intelligence platform for decoding cultural signals, tracking stance flips, and visualizing narrative shifts in real-time.",
  keywords: ["culture", "intelligence", "mindshare", "stance tracking", "narrative analysis", "visualization", "dashboard"],
  authors: [{ name: "Culture Minds Team" }],
  openGraph: {
    title: "Culture Minds 360",
    description: "Real-time cultural intelligence and narrative tracking.",
    url: "https://cultureminds360.com",
    siteName: "Culture Minds 360",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Culture Minds 360",
    description: "Real-time cultural intelligence and narrative tracking.",
    creator: "@cultureminds360",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black`}
      >
        {/* Layer 1: WebGL shader - animated circular gradient waves (Framer-style) */}
        <ShaderBackground />

        {/* Layer 2: Particle network */}
        <ParticleNetwork particleCount={40} connectionDistance={100} />

        {/* Layer 3: White lamp spotlight following cursor */}
        <MouseSpotlight
          size={600}
          intensity={0.10}
          ambientScale={2.0}
          stiffness={100}
          damping={30}
          enablePulse={true}
        />

        <ThemeProvider>
          <div className="relative z-10">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
