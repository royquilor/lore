import type { Metadata } from "next";
// Fonts ship with the `geist` package and are served from this app, not fetched from Google Fonts.
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { GeistSerifRegular } from "geist/font/serif/regular";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lore",
  description: "Your backstory, next to your name. A component for portfolios.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${GeistSerifRegular.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
