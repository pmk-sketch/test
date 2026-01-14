'use client';

import { useRouter } from 'next/navigation';
// 학생 인증 정보를 사용하기 위해 Hook을 가져옵니다.
import { useStudent } from '@/context/StudentContext';
import { LogOut, User } from 'lucide-react';

/**
 * 앱의 상단 헤더 컴포넌트입니다.
 * 앱 이름과 현재 로그인한 학생의 상태를 보여줍니다.
 */
export default function Header() {
    // 핀번호 로그인을 통해 저장된 학생 정보와 로그아웃 함수를 가져옵니다.
    const { student, loading, logout } = useStudent();
    const router = useRouter();

    // 로그아웃 버튼을 눌렀을 때 실행되는 함수
    const handleLogout = () => {
        logout(); // 인증 정보 삭제
        router.refresh(); // 페이지 새로고침하여 상태 반영
    };

    return (
        <header className="p-8 pb-4 flex justify-between items-center">
            {/* 앱 로고와 설명 */}
            <div>
                <h1 className="text-3xl font-bold text-[#5D4037]">BookDaily</h1>
                <p className="text-sm text-[#8B735B]">오늘의 문장을 기록해보세요</p>
            </div>

            {/* 로그인 상태에 따른 버튼 표시 */}
            {!loading && (
                <div className="flex items-center gap-4">
                    {student ? (
                        // 로그인된 경우: 학생 이름과 로그아웃 버튼
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2 bg-[#F0EBE0] px-3 py-1.5 rounded-full">
                                <div className="w-6 h-6 bg-[#8FA998] rounded-full flex items-center justify-center text-white">
                                    <User className="w-4 h-4" />
                                </div>
                                <span className="text-sm font-bold text-[#5D4037]">{student.name}</span>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="p-2 hover:bg-[#F0EBE0] rounded-full transition-colors text-gray-400 hover:text-red-500"
                                title="로그아웃"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        // 로그인되지 않은 경우: 로그인 버튼
                        <button
                            onClick={() => router.push('/login')}
                            className="text-sm font-bold text-[#8FA998] hover:bg-[#8FA998] hover:text-white px-4 py-2 rounded-xl transition-all border border-[#8FA998]"
                        >
                            로그인하기
                        </button>
                    )}
                </div>
            )}
        </header>
    );
}
