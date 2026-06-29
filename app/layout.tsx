import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "User Management",
  description: "Simple user management built with Next.js + Prisma",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
