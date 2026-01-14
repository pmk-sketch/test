'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, X, PenTool } from 'lucide-react';
import { supabase } from '@/lib/supabase';
// 학생 인증 정보를 사용하기 위해 Hook을 가져옵니다.
import { useStudent } from '@/context/StudentContext';

/**
 * 오늘의 독서 기록(시작/끝 페이지, 생각 등)을 추가하는 양식 컴포넌트입니다.
 */
export default function AddLogForm() {
    const router = useRouter();
    // 핀번호 로그인을 통해 저장된 학생 정보와 로딩 상태를 가져옵니다.
    const { student, loading: authLoading } = useStudent();

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        start_page: '',
        end_page: '',
        memorable_sentence: '',
        thoughts: '',
    });

    // 로그인하지 않은 학생이 접근하려고 하면 로그인 페이지로 보냅니다.
    useEffect(() => {
        if (!authLoading && !student) {
            router.push('/login');
        }
    }, [student, authLoading, router]);

    // 기록 저장 버튼을 눌렀을 때 실행되는 함수
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!student) return;
        setLoading(true);

        try {
            // 1. 책 정보 등록 (없으면 새로 만들고, 있으면 해당 ID 사용)
            // 여기서는 단순화를 위해 매번 새로 등록하거나 기존 정보를 찾는 방식을 씁니다.
            const { data: bookData, error: bookError } = await supabase
                .from('books')
                .insert([{
                    title: formData.title,
                    author: formData.author,
                    student_id: student.id // user_id 대신 student_id를 저장합니다.
                }])
                .select()
                .single();

            if (bookError) throw bookError;

            // 2. 읽은 페이지와 생각 등을 기록(Logs) 테이블에 저장
            const { error: logError } = await supabase
                .from('reading_logs')
                .insert([{
                    book_id: bookData?.id,
                    start_page: parseInt(formData.start_page) || 0,
                    end_page: parseInt(formData.end_page) || 0,
                    memorable_sentence: formData.memorable_sentence,
                    thoughts: formData.thoughts,
                    student_id: student.id // 여기도 student_id를 사용합니다.
                }]);

            if (logError) throw logError;

            alert('오늘의 기록이 소중하게 저장되었습니다! ✨');
            router.push('/');
        } catch (error) {
            console.error('저장 실패:', error);
            alert('기록을 저장하는 중에 문제가 생겼어요. 다시 시도해볼까요?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
        >
            {/* 제목 영역 */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-[#5D4037]">
                    <PenTool className="w-6 h-6 text-[#8FA998]" />
                    오늘의 한 조착
                </h2>
                <button onClick={() => router.back()} className="p-2 hover:bg-[#F0EBE0] rounded-full transition-colors">
                    <X className="w-6 h-6" />
                </button>
            </div>

            {/* 입력 폼 영역 */}
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* 책 제목 입력 */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1 text-[#8B735B]">읽고 있는 책</label>
                    <input
                        required
                        className="w-full diary-card p-4 focus:ring-2 focus:ring-[#8FA998] outline-none"
                        placeholder="어떤 책을 읽고 있나요?"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                </div>

                {/* 페이지 입력 (시작 ~ 끝) */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold ml-1 text-[#8B735B]">시작 페이지</label>
                        <input
                            type="number"
                            className="w-full diary-card p-4 focus:ring-2 focus:ring-[#8FA998] outline-none"
                            placeholder="0"
                            value={formData.start_page}
                            onChange={(e) => setFormData({ ...formData, start_page: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold ml-1 text-[#8B735B]">끝 페이지</label>
                        <input
                            type="number"
                            className="w-full diary-card p-4 focus:ring-2 focus:ring-[#8FA998] outline-none"
                            placeholder="100"
                            value={formData.end_page}
                            onChange={(e) => setFormData({ ...formData, end_page: e.target.value })}
                        />
                    </div>
                </div>

                {/* 인상 깊은 문구 입력 */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1 text-[#8B735B]">기억하고 싶은 문구</label>
                    <textarea
                        className="w-full diary-card p-4 h-24 resize-none focus:ring-2 focus:ring-[#8FA998] outline-none leading-relaxed"
                        placeholder="마음에 남은 소중한 한 줄이 있나요?"
                        value={formData.memorable_sentence}
                        onChange={(e) => setFormData({ ...formData, memorable_sentence: e.target.value })}
                    />
                </div>

                {/* 내 생각 입력 */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1 text-[#8B735B]">나의 생각</label>
                    <textarea
                        className="w-full diary-card p-4 h-32 resize-none focus:ring-2 focus:ring-[#8FA998] outline-none leading-relaxed"
                        placeholder="어떤 기분이 들었는지, 무엇을 느꼈는지 자유롭게 적어보세요."
                        value={formData.thoughts}
                        onChange={(e) => setFormData({ ...formData, thoughts: e.target.value })}
                    />
                </div>

                {/* 저장 버튼 */}
                <button
                    disabled={loading}
                    className="w-full bg-[#5D4037] text-white p-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#4E342E] transition-all disabled:bg-gray-400 shadow-md"
                >
                    {loading ? '기록을 담는 중...' : (
                        <>
                            <Save className="w-5 h-5" />
                            오늘의 기록 저장하기
                        </>
                    )}
                </button>
            </form>
        </motion.div>
    );
}
