"use client";

import { useState } from "react";
import Script from "next/script";
import { Navbar, Sidebar } from "@/components/ui/Navigation";
import "./globals.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0a0f1e] text-white selection:bg-blue-500/30 font-sans">
        <Script src="https://js.puter.com/v2/" strategy="afterInteractive" />
        {/* Background effects */}
        <div className="fixed inset-0 z-0 flex justify-center pointer-events-none overflow-hidden">
          <div className="absolute -top-[20%] w-[1000px] h-[500px] bg-blue-600/20 blur-[120px] rounded-full mix-blend-screen" />
          <div className="absolute top-[20%] -right-[10%] w-[800px] h-[600px] bg-purple-600/10 blur-[120px] rounded-full mix-blend-screen" />
          <div className="absolute bottom-[-10%] -left-[10%] w-[600px] h-[600px] bg-cyan-600/10 blur-[100px] rounded-full mix-blend-screen" />
        </div>

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          <main className="flex-1 w-full max-w-7xl mx-auto px-6 pt-24 pb-12">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
