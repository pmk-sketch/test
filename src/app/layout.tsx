'use client';

import Link from "next/link";
// 학생 인증 정보를 관리하는 Provider를 가져옵니다.
import { StudentProvider } from "@/context/StudentContext";
import Header from "@/components/Header";
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import "./globals.css";

/**
 * 앱의 전체적인 틀을 담당하는 레이아웃 컴포넌트입니다.
 * 모든 페이지는 이 레이아웃 안에 렌더링됩니다.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  return (
    <html lang="ko">
      <body className="antialiased min-h-screen flex flex-col items-center p-4 sm:p-8 bg-[#F0EBE0]">
        {/* 학생 인증 상태를 앱 전체에 공유합니다. */}
        <StudentProvider>
          <main className="w-full max-w-2xl bg-[#FDFBF7] min-h-[90vh] rounded-[2rem] shadow-xl border border-[#E0DCC8] overflow-hidden flex flex-col">
            {/* 상단 포인트 컬러 바 */}
            <div className="h-4 bg-[#8FA998]" />

            {/* 머리글 영역 (로고 등) */}
            <Header />

            {/* 페이지 콘텐츠 영역 (애니메이션 효과 포함) */}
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

            {/* 바닥글 영역 (하단 네비게이션 메뉴) */}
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
        </StudentProvider>
      </body>
    </html>
  );
}
