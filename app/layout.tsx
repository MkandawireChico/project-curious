import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Curious",
  description: "A little experiment in getting to know someone.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
