'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, User, Lock, Delete } from 'lucide-react';
import { useStudent } from '@/context/StudentContext';

/**
 * 학생들을 위한 핀번호 로그인 페이지입니다.
 * 1단계: 이름 입력
 * 2단계: 4~6자리 핀번호 입력
 */
export default function LoginPage() {
    const [step, setStep] = useState(1); // 1: 이름 입력, 2: 핀번호 입력
    const [name, setName] = useState('');
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const { login } = useStudent();

    // 이름 입력 후 핀번호 단계로 이동
    const handleNextStep = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) setStep(2);
    };

    // 핀번호 버튼 클릭 핸들러
    const handlePinClick = (num: string) => {
        if (pin.length < 6) setPin(prev => prev + num);
    };

    // 지우기 버튼 핸들러
    const handleDelete = () => {
        setPin(prev => prev.slice(0, -1));
    };

    // 실제 로그인 처리
    const handleLogin = async () => {
        if (pin.length < 4) {
            alert('핀번호는 최소 4자리여야 해요.');
            return;
        }

        setLoading(true);
        const success = await login(name, pin);

        if (success) {
            router.push('/');
            router.refresh();
        } else {
            alert('이름이나 핀번호가 맞지 않아요. 다시 확인해볼까요?');
            setPin(''); // 실패 시 핀번호 초기화
        }
        setLoading(false);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] py-8">
            <AnimatePresence mode="wait">
                {step === 1 ? (
                    // 1단계: 이름 입력 화면
                    <motion.div
                        key="name-step"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="w-full max-w-sm space-y-8"
                    >
                        <div className="text-center space-y-3">
                            <div className="bg-[#8FA998] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <User className="text-white w-8 h-8" />
                            </div>
                            <h2 className="text-2xl font-bold text-[#5D4037]">반가워요!</h2>
                            <p className="text-[#8B735B]">이름을 알려주세요.</p>
                        </div>

                        <form onSubmit={handleNextStep} className="space-y-4">
                            <input
                                autoFocus
                                type="text"
                                className="w-full p-4 text-center text-xl font-bold border-2 border-[#E0DCC8] rounded-2xl outline-none focus:border-[#8FA998] transition-colors"
                                placeholder="이름 입력"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                            <button
                                type="submit"
                                disabled={!name}
                                className="w-full bg-[#5D4037] text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#4E342E] transition-all disabled:opacity-50"
                            >
                                다음으로 <LogIn className="w-5 h-5" />
                            </button>
                        </form>
                    </motion.div>
                ) : (
                    // 2단계: 핀번호 입력 화면 (키패드 포함)
                    <motion.div
                        key="pin-step"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="w-full max-w-sm space-y-8"
                    >
                        <div className="text-center space-y-3">
                            <h2 className="text-2xl font-bold text-[#5D4037]">{name} 학생,</h2>
                            <p className="text-[#8B735B]">비밀번호(핀번호)를 입력해주세요.</p>

                            {/* 입력된 핀번호 표시 (점으로) */}
                            <div className="flex justify-center gap-4 py-4">
                                {[...Array(6)].map((_, i) => (
                                    <div
                                        key={i}
                                        className={`w-4 h-4 rounded-full border-2 border-[#E0DCC8] ${i < pin.length ? 'bg-[#8FA998] border-[#8FA998]' : 'bg-transparent'}`}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* 숫자 키패드 */}
                        <div className="grid grid-cols-3 gap-4">
                            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                                <button
                                    key={num}
                                    onClick={() => handlePinClick(num)}
                                    className="p-4 text-2xl font-bold bg-white border border-[#E0DCC8] rounded-xl hover:bg-[#F0EBE0] active:scale-95 transition-all text-[#5D4037]"
                                >
                                    {num}
                                </button>
                            ))}
                            <button onClick={() => setStep(1)} className="p-4 text-sm font-bold text-[#8B735B] hover:underline">취소</button>
                            <button
                                onClick={() => handlePinClick('0')}
                                className="p-4 text-2xl font-bold bg-white border border-[#E0DCC8] rounded-xl hover:bg-[#F0EBE0] active:scale-95 transition-all text-[#5D4037]"
                            >
                                0
                            </button>
                            <button
                                onClick={handleDelete}
                                className="p-4 flex items-center justify-center bg-[#F0EBE0] rounded-xl hover:bg-[#E0DCC8]"
                            >
                                <Delete className="w-6 h-6 text-[#5D4037]" />
                            </button>
                        </div>

                        <button
                            disabled={loading || pin.length < 4}
                            onClick={handleLogin}
                            className="w-full bg-[#8FA998] text-white p-5 rounded-2xl font-bold text-lg shadow-lg hover:brightness-105 active:scale-95 transition-all disabled:opacity-50"
                        >
                            {loading ? '확인 중...' : '입력 완료 ✨'}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
