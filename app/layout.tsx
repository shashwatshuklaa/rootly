import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rootly — figure it out together",
  description:
    "Patient, step-by-step help for everyday technology problems.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
