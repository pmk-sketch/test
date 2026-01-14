'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Book, ChevronRight, BookOpen, Trash2, Edit } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';

export default function LibraryPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'books' | 'logs'>('books');
    const [books, setBooks] = useState<any[]>([]);
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            const fetchData = async () => {
                setLoading(true);
                // Fetch Books
                const { data: booksData } = await supabase
                    .from('books')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });

                if (booksData) setBooks(booksData);

                // Fetch Logs
                const { data: logsData } = await supabase
                    .from('reading_logs')
                    .select('*, books(title)')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });

                if (logsData) setLogs(logsData);
                setLoading(false);
            };
            fetchData();
        }
    }, [user]);

    const handleDeleteLog = async (logId: string) => {
        if (!confirm('정말로 이 기록을 삭제하시겠습니까?')) return;

        const { error } = await supabase
            .from('reading_logs')
            .delete()
            .eq('id', logId);

        if (!error) {
            setLogs(logs.filter(log => log.id !== logId));
            alert('기록이 삭제되었습니다.');
        } else {
            console.error(error);
            alert('삭제 중 오류가 발생했습니다.');
        }
    };

    return (
        <div className="space-y-6 py-4">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#5D4037]">나의 서재</h2>
                <div className="flex bg-[#F0EBE0] p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('books')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'books' ? 'bg-white text-[#5D4037] shadow-sm' : 'text-[#8B735B]'}`}
                    >
                        책 목록
                    </button>
                    <button
                        onClick={() => setActiveTab('logs')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'logs' ? 'bg-white text-[#5D4037] shadow-sm' : 'text-[#8B735B]'}`}
                    >
                        독서 기록
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-20 text-gray-400">서재를 불러오고 있어요...</div>
            ) : activeTab === 'books' ? (
                // Books List
                books.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {books.map((book) => (
                            <motion.div
                                key={book.id}
                                whileHover={{ scale: 1.01 }}
                                className="diary-card p-5 flex items-center justify-between group cursor-pointer"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-16 bg-[#F3E5AB] rounded-md flex items-center justify-center shadow-sm group-hover:bg-[#F0E19A] transition-colors">
                                        <Book className="w-6 h-6 text-[#5D4037]" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">{book.title}</h3>
                                        <p className="text-sm text-[#8B735B]">{book.author || '저자 미상'}</p>
                                        <div className="mt-1">
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${book.status === 'completed' ? 'bg-[#8FA998] text-white' : 'bg-[#F3E5AB] text-[#5D4037]'}`}>
                                                {book.status === 'completed' ? '완독' : '읽는 중'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#5D4037] transition-colors" />
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-[#FDFBF7] rounded-[2rem] border-2 border-dashed border-[#E0DCC8]">
                        <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-[#8B735B]">아직 서재에 책이 없어요.</p>
                        <Link href="/write">
                            <button className="mt-6 px-6 py-2 bg-[#5D4037] text-white rounded-full text-sm font-medium">책 등록하기</button>
                        </Link>
                    </div>
                )
            ) : (
                // Logs List
                logs.length > 0 ? (
                    <div className="space-y-4">
                        {logs.map((log) => (
                            <motion.div
                                key={log.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="diary-card p-6 space-y-3 relative group"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-[#8FA998] bg-[#8FA998]/10 px-2 py-1 rounded-full">
                                            {log.books?.title}
                                        </span>
                                        <span className="text-xs text-gray-400">{new Date(log.read_date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        {/* Edit Button */}
                                        <Link href={`/logs/edit/${log.id}`}>
                                            <button className="p-1.5 text-gray-400 hover:text-[#5D4037] hover:bg-[#F0EBE0] rounded-full transition-colors">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                        </Link>
                                        {/* Delete Button */}
                                        <button
                                            onClick={() => handleDeleteLog(log.id)}
                                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {log.memorable_sentence && (
                                    <p className="text-[#5D4037] font-medium italic border-l-4 border-[#F3E5AB] pl-3 py-1">
                                        "{log.memorable_sentence}"
                                    </p>
                                )}
                                <p className="text-sm text-[#8B735B] whitespace-pre-wrap">{log.thoughts}</p>
                                <div className="text-xs text-gray-400 pt-2 border-t border-[#F0EBE0]">
                                    <span className="flex items-center gap-1">
                                        <BookOpen className="w-3 h-3" /> {log.start_page}p - {log.end_page}p
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-[#FDFBF7] rounded-[2rem] border-2 border-dashed border-[#E0DCC8]">
                        <Edit className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-[#8B735B]">아직 작성된 독서 기록이 없어요.</p>
                        <Link href="/write">
                            <button className="mt-6 px-6 py-2 bg-[#5D4037] text-white rounded-full text-sm font-medium">기록 시작하기</button>
                        </Link>
                    </div>
                )
            )}
        </div>
    );
}
