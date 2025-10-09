import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "People Picker",
  description: process.env.TASK ?? "Build People Picker MVP based on Okta directory integration",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-background text-foreground">
      <body className={`${inter.className} min-h-screen bg-background text-foreground`}>
        <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-6 py-10">
          {children}
        </div>
      </body>
    </html>
  );
}
