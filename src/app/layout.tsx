import "./globals.css";
import type { Metadata } from "next";
import ChatBot from "@/components/ChatBot";

export const metadata: Metadata = {
  title: "Animal Rescue Assistant",
  description: "A coordination platform for reporting and managing animal rescue in India.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-bg text-ink relative">
        {children}
        <ChatBot />
      </body>
    </html>
  );
}
