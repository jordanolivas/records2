import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EIGENSTATE Pizza - Recipe Logging System",
  description: "32-Hour pH-Stabilized Pizza Production Checklist with AI Chat",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
