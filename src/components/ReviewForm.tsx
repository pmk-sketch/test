'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, X, Star, Book } from 'lucide-react';
import { supabase } from '@/lib/supabase';
// 학생 인증 정보를 사용하기 위해 Hook을 가져옵니다.
import { useStudent } from '@/context/StudentContext';

/**
 * 다 읽은 책에 대해 독후감을 남기는 양식 컴포넌트입니다.
 */
export default function ReviewForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // 학생 인증 정보와 로딩 상태를 가져옵니다.
    const { student, loading: authLoading } = useStudent();

    // URL에서 전달된 책 ID와 제목 정보를 가져옵니다.
    const bookId = searchParams.get('bookId');
    const bookTitle = searchParams.get('title');

    const [loading, setLoading] = useState(false);
    const [rating, setRating] = useState(5);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
    });

    // 로그인하지 않은 경우 로그인 페이지로 리다이렉트합니다.
    useEffect(() => {
        if (!authLoading && !student) {
            router.push('/login');
        }
    }, [student, authLoading, router]);

    // 독후감 저장 버튼 클릭 시 실행
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!student || !bookId) return;
        setLoading(true);

        try {
            // 독후감 데이터를 DB에 저장합니다.
            const { error } = await supabase
                .from('reading_reviews')
                .insert([{
                    book_id: bookId,
                    student_id: student.id, // user_id 대신 student_id를 사용합니다.
                    title: formData.title,
                    content: formData.content,
                    rating: rating
                }]);

            if (error) throw error;

            // 책의 상태를 '다 읽음(completed)'으로 업데이트합니다.
            await supabase.from('books').update({ status: 'completed' }).eq('id', bookId);

            alert('나만의 소중한 독후감이 저장되었습니다! 🏆');
            router.push('/');
        } catch (error) {
            console.error('독후감 저장 오류:', error);
            alert('독후감을 저장하는 중에 오류가 발생했어요.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            {/* 상단 안내 영역 */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 text-[#5D4037]">
                        <Book className="w-6 h-6 text-[#F3E5AB]" />
                        독후감 남기기
                    </h2>
                    <p className="text-sm text-[#8B735B] mt-1">"{bookTitle}" 책은 어떠셨나요?</p>
                </div>
                <button onClick={() => router.back()} className="p-2 hover:bg-[#F0EBE0] rounded-full transition-colors">
                    <X className="w-6 h-6" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* 별점 선택 영역 */}
                <div className="flex justify-center gap-2 py-4">
                    {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                            key={s}
                            onClick={() => setRating(s)}
                            className={`w-10 h-10 cursor-pointer transition-all ${s <= rating ? 'text-[#F3E5AB] fill-[#F3E5AB]' : 'text-gray-300'}`}
                        />
                    ))}
                </div>

                {/* 독후감 제목 입력 */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1 text-[#8B735B]">독후감 제목</label>
                    <input
                        required
                        className="w-full diary-card p-4 focus:ring-2 focus:ring-[#8FA998] outline-none"
                        placeholder="이 책을 한마디로 정의한다면?"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                </div>

                {/* 독후감 내용 입력 */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1 text-[#8B735B]">나의 생각 정리하기</label>
                    <textarea
                        required
                        className="w-full diary-card p-4 h-64 resize-none focus:ring-2 focus:ring-[#8FA998] outline-none leading-relaxed"
                        placeholder="가장 기억에 남는 장면이나, 이 책을 읽고 변화된 생각이 있다면 자유롭게 적어주세요."
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    />
                </div>

                {/* 저장 버튼 */}
                <button
                    disabled={loading}
                    className="w-full bg-[#8FA998] text-white p-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#7D9686] transition-all disabled:bg-gray-400 shadow-lg"
                >
                    {loading ? '기록을 남기는 중...' : (
                        <>
                            <Save className="w-5 h-5" />
                            독후감 저장하기
                        </>
                    )}
                </button>
            </form>
        </motion.div>
    );
}
