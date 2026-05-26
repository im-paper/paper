import type { Metadata } from "next";
import { Nanum_Pen_Script } from "next/font/google";
import "./globals.css";

const nanumPen = Nanum_Pen_Script({
  variable: "--font-diary",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "오늘의 그림일기",
  description: "매일매일 그림으로 기억하는 나의 하루",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${nanumPen.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-amber-50">{children}</body>
    </html>
  );
}
