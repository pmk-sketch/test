'use client';

import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { LogOut, User } from 'lucide-react';

export default function Header() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.refresh();
    };

    return (
        <header className="p-8 pb-4 flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-bold text-[#5D4037]">BookDaily</h1>
                <p className="text-sm text-[#8B735B]">오늘의 문장을 기록해보세요</p>
            </div>
            {!loading && (
                <div className="flex items-center gap-4">
                    {user ? (
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-[#8FA998] rounded-full flex items-center justify-center text-white">
                                <User className="w-5 h-5" />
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
                        <button
                            onClick={() => router.push('/login')}
                            className="text-sm font-medium text-[#8FA998] hover:underline"
                        >
                            로그인
                        </button>
                    )}
                </div>
            )}
        </header>
    );
}
