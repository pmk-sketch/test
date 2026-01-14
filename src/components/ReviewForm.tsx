'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, X, Star, Book } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';

export default function ReviewForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, loading: authLoading } = useAuth();
    const bookId = searchParams.get('bookId');
    const bookTitle = searchParams.get('title');

    const [loading, setLoading] = useState(false);
    const [rating, setRating] = useState(5);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
    });

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
        if (!bookId) {
            // 책 선택이 안된 경우 (후속 처리 예정)
        }
    }, [user, authLoading, router, bookId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !bookId) return;
        setLoading(true);

        try {
            const { error } = await supabase
                .from('reading_reviews')
                .insert([{
                    book_id: bookId,
                    user_id: user.id,
                    title: formData.title,
                    content: formData.content,
                    rating: rating
                }]);

            if (error) throw error;

            // 책 상태를 'completed'로 업데이트
            await supabase.from('books').update({ status: 'completed' }).eq('id', bookId);

            alert('나만의 소중한 독후감이 저장되었습니다! 🏆');
            router.push('/');
        } catch (error) {
            console.error(error);
            alert('저장 중 오류가 발생했습니다.');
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
                <div className="flex justify-center gap-2 py-4">
                    {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                            key={s}
                            onClick={() => setRating(s)}
                            className={`w-10 h-10 cursor-pointer transition-all ${s <= rating ? 'text-[#F3E5AB] fill-[#F3E5AB]' : 'text-gray-300'}`}
                        />
                    ))}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1">독후감 제목</label>
                    <input
                        required
                        className="w-full diary-card p-4 focus:ring-2 focus:ring-[#8FA998] outline-none"
                        placeholder="이 책을 한마디로 정의한다면?"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1">나의 생각 정리하기</label>
                    <textarea
                        required
                        className="w-full diary-card p-4 h-64 resize-none focus:ring-2 focus:ring-[#8FA998] outline-none leading-relaxed"
                        placeholder="가장 기억에 남는 장면이나, 이 책을 읽고 변화된 생각이 있다면 자유롭게 적어주세요."
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    />
                </div>

                <button
                    disabled={loading}
                    className="w-full bg-[#8FA998] text-white p-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#7D9686] transition-all disabled:bg-gray-400"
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
