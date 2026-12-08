import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OneAPI Hub — All AI. One Workspace. One API.",
  description:
    "A secure workspace for connecting AI providers, discovering models, and building with one API.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
