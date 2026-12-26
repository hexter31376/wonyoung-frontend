import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_KR } from "next/font/google";

import { themeScript } from "@/lib/theme";

import "./globals.css";

const plexSansKr = IBM_Plex_Sans_KR({
  variable: "--font-plex-sans-kr",
  weight: ["400", "500", "600"],
  preload: false,
});

export const metadata: Metadata = {
  title: "wonyoung",
  description: "서버와 블로그, 메일, AI, 파일을 한곳에서 관리하는 개인 콘솔",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${plexSansKr.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
