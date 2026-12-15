import type { Metadata } from "next";
import { Cinzel } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["600", "800"] });

export const metadata: Metadata = {
  title: "Wildle",
  description: "Guess the Wild Rift champion of the day.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cinzel.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
