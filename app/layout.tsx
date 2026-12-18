import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "StrategyVerdict",
  description: "Explainable football research and strategy engine powered by ESPN match data."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
