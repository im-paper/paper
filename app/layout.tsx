import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PAPER — 디자인 포트폴리오",
  description:
    "브랜딩, 디지털 디자인, 그래픽과 실험 작업을 모은 디자인 포트폴리오.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
