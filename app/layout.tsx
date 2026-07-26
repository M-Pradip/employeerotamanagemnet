import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Employee Rota Management System",
  description: "A simple university project for rota and leave management.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
