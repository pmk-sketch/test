'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, X, PenTool, Book } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { use } from 'react';

export default function EditLogPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [bookTitle, setBookTitle] = useState('');
    const [formData, setFormData] = useState({
        start_page: '',
        end_page: '',
        memorable_sentence: '',
        thoughts: '',
    });

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }

        if (user && id) {
            const fetchLog = async () => {
                const { data, error } = await supabase
                    .from('reading_logs')
                    .select('*, books(title)')
                    .eq('id', id)
                    .single();

                if (error || !data) {
                    console.error(error);
                    alert('기록을 찾을 수 없습니다.');
                    router.back();
                    return;
                }

                setFormData({
                    start_page: data.start_page.toString(),
                    end_page: data.end_page.toString(),
                    memorable_sentence: data.memorable_sentence || '',
                    thoughts: data.thoughts || '',
                });
                setBookTitle(data.books?.title || '알 수 없는 책');
                setLoading(false);
            };
            fetchLog();
        }
    }, [user, authLoading, router, id]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setSaving(true);

        try {
            const { error } = await supabase
                .from('reading_logs')
                .update({
                    start_page: parseInt(formData.start_page) || 0,
                    end_page: parseInt(formData.end_page) || 0,
                    memorable_sentence: formData.memorable_sentence,
                    thoughts: formData.thoughts,
                })
                .eq('id', id);

            if (error) throw error;

            alert('수정된 내용이 저장되었습니다! ✨');
            router.back(); // 뒤로 가기 (서재 또는 이전 페이지)
        } catch (error) {
            console.error(error);
            alert('수정 중 오류가 발생했습니다.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center py-20 text-gray-400">기록을 불러오는 중...</div>;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 py-4"
        >
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-[#5D4037]">
                    <PenTool className="w-6 h-6 text-[#8FA998]" />
                    기록 수정하기
                </h2>
                <button onClick={() => router.back()} className="p-2 hover:bg-[#F0EBE0] rounded-full transition-colors">
                    <X className="w-6 h-6" />
                </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1 text-[#8B735B]">읽은 책</label>
                    <div className="w-full diary-card p-4 bg-gray-50 flex items-center gap-2 text-gray-600">
                        <Book className="w-4 h-4" />
                        {bookTitle}
                    </div>
                </div>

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

                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1 text-[#8B735B]">기억하고 싶은 문구</label>
                    <textarea
                        className="w-full diary-card p-4 h-24 resize-none focus:ring-2 focus:ring-[#8FA998] outline-none"
                        placeholder="마음에 남은 한 문장을 적어보세요"
                        value={formData.memorable_sentence}
                        onChange={(e) => setFormData({ ...formData, memorable_sentence: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold ml-1 text-[#8B735B]">나의 생각</label>
                    <textarea
                        className="w-full diary-card p-4 h-32 resize-none focus:ring-2 focus:ring-[#8FA998] outline-none"
                        placeholder="어떤 생각이 드셨나요? 짧게라도 남겨보세요."
                        value={formData.thoughts}
                        onChange={(e) => setFormData({ ...formData, thoughts: e.target.value })}
                    />
                </div>

                <button
                    disabled={saving}
                    className="w-full bg-[#5D4037] text-white p-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#4E342E] transition-all disabled:bg-gray-400"
                >
                    {saving ? '수정사항 저장 중...' : (
                        <>
                            <Save className="w-5 h-5" />
                            수정 완료
                        </>
                    )}
                </button>
            </form>
        </motion.div>
    );
}
