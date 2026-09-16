import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Dock from "@/components/Dock";
import LoadingScreen from "@/components/LoadingScreen";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "Creator Studio",
  description: "AI-powered content creation toolkit for YouTube creators",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${playfair.variable} font-sans antialiased bg-background text-text-primary`}
      >
        <LoadingScreen />
        <Dock />
        <div className="min-h-screen pb-24">
          <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
        </div>
      </body>
    </html>
  );
}
