'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { LogIn, UserPlus } from 'lucide-react';

export default function AuthPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const router = useRouter();

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                alert('이메일 확인 링크를 보냈어요! 확인 후 로그인해주세요.');
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                router.push('/');
                router.refresh();
            }
        } catch (error: any) {
            alert(error.message || '인증 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center space-y-8 py-12">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="diary-card p-8 w-full max-w-sm space-y-6"
            >
                <div className="text-center space-y-2">
                    <h2 className="text-2xl font-bold">{isSignUp ? '반가워요!' : '다시 만났네요!'}</h2>
                    <p className="text-sm text-[#8B735B]">
                        {isSignUp ? '북대일리에서 소중한 책 읽기를 시작해요' : '오늘의 독서 기록을 남겨볼까요?'}
                    </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold ml-1">이메일</label>
                        <input
                            type="email"
                            required
                            className="w-full border border-[#E0DCC8] rounded-xl p-3 outline-none focus:ring-2 focus:ring-[#8FA998]"
                            placeholder="example@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold ml-1">비밀번호</label>
                        <input
                            type="password"
                            required
                            className="w-full border border-[#E0DCC8] rounded-xl p-3 outline-none focus:ring-2 focus:ring-[#8FA998]"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        disabled={loading}
                        className="w-full bg-[#5D4037] text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#4E342E] transition-all"
                    >
                        {loading ? '잠시만요...' : (
                            isSignUp ? <><UserPlus className="w-5 h-5" /> 시작하기</> : <><LogIn className="w-5 h-5" /> 로그인</>
                        )}
                    </button>
                </form>

                <div className="text-center">
                    <button
                        onClick={() => setIsSignUp(!isSignUp)}
                        className="text-sm text-[#8FA998] hover:underline"
                    >
                        {isSignUp ? '이미 계정이 있나요? 로그인' : '처음이신가요? 회원가입'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
