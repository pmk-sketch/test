'use client';

import Link from "next/link";
import AuthProvider from "@/components/AuthProvider";
import Header from "@/components/Header";
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import "./globals.css";


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  return (
    <html lang="ko">
      <body className="antialiased min-h-screen flex flex-col items-center p-4 sm:p-8">
        <AuthProvider>
          <main className="w-full max-w-2xl bg-[#FDFBF7] min-h-[90vh] rounded-[2rem] shadow-xl border border-[#E0DCC8] overflow-hidden flex flex-col">
            <div className="h-4 bg-[#8FA998]" />

            <Header />

            <div className="flex-1 p-8 pt-0 overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </div>

            <footer className="p-6 border-t border-[#F0EBE0] flex justify-around text-[#8B735B]">
              <Link href="/">
                <button className="hover:text-[#5D4037] transition-colors font-medium text-sm">홈</button>
              </Link>
              <Link href="/library">
                <button className="hover:text-[#5D4037] transition-colors font-medium text-sm">내 서재</button>
              </Link>
              <Link href="/write">
                <button className="hover:text-[#5D4037] transition-colors font-medium text-sm">기록하기</button>
              </Link>
            </footer>
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
