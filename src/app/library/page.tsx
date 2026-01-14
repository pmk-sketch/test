'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Book, ChevronRight, BookOpen, Trash2, Edit } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
// 학생 인증 정보를 사용하기 위해 Hook을 가져옵니다.
import { useStudent } from '@/context/StudentContext';

/**
 * 학생의 개인 서재 페이지입니다.
 * 내가 등록한 책 목록과 그동안 남긴 모든 독서 기록을 확인할 수 있습니다.
 */
export default function LibraryPage() {
    // 핀번호 로그인을 통해 저장된 학생 정보를 가져옵니다.
    const { student } = useStudent();

    // 현재 보고 있는 탭 (책 목록 또는 독서 기록)
    const [activeTab, setActiveTab] = useState<'books' | 'logs'>('books');
    const [books, setBooks] = useState<any[]>([]);
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // 페이지가 열리면 학생의 데이터를 불러옵니다.
    useEffect(() => {
        if (student) {
            const fetchData = async () => {
                setLoading(true);
                try {
                    // 1. 등록된 책 목록 가져오기
                    const { data: booksData } = await supabase
                        .from('books')
                        .select('*')
                        .eq('student_id', student.id) // student_id로 필터링
                        .order('created_at', { ascending: false });

                    if (booksData) setBooks(booksData);

                    // 2. 작성된 독서 기록들 가져오기
                    const { data: logsData } = await supabase
                        .from('reading_logs')
                        .select('*, books(title)')
                        .eq('student_id', student.id)
                        .order('created_at', { ascending: false });

                    if (logsData) setLogs(logsData);
                } catch (err) {
                    console.error('데이터 불러오기 실패:', err);
                } finally {
                    setLoading(false);
                }
            };
            fetchData();
        }
    }, [student]);

    // 독서 기록을 삭제하는 함수
    const handleDeleteLog = async (logId: string) => {
        if (!confirm('정말로 이 소중한 기록을 삭제할까요?')) return;

        const { error } = await supabase
            .from('reading_logs')
            .delete()
            .eq('id', logId);

        if (!error) {
            // 화면에서 즉시 삭제된 기록을 제외시킵니다.
            setLogs(logs.filter(log => log.id !== logId));
            alert('기록이 조용히 사라졌어요.');
        } else {
            alert('삭제 중에 문제가 생겼어요. 다시 시도해볼까요?');
        }
    };

    return (
        <div className="space-y-6 py-4">
            {/* 상단 탭 메뉴 영역 */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#5D4037]">나의 서재</h2>
                <div className="flex bg-[#F0EBE0] p-1 rounded-lg shadow-inner">
                    <button
                        onClick={() => setActiveTab('books')}
                        className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'books' ? 'bg-white text-[#5D4037] shadow-sm' : 'text-[#8B735B]'}`}
                    >
                        책 목록
                    </button>
                    <button
                        onClick={() => setActiveTab('logs')}
                        className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'logs' ? 'bg-white text-[#5D4037] shadow-sm' : 'text-[#8B735B]'}`}
                    >
                        독서 기록
                    </button>
                </div>
            </div>

            {loading ? (
                // 로딩 중일 때 표시
                <div className="text-center py-20 text-gray-400">서재의 먼지를 털어내고 있어요...</div>
            ) : activeTab === 'books' ? (
                // 책 목록 탭 내용
                books.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {books.map((book) => (
                            <motion.div
                                key={book.id}
                                whileHover={{ scale: 1.01 }}
                                className="diary-card p-5 flex items-center justify-between group cursor-pointer border border-[#E0DCC8]"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-16 bg-[#F3E5AB] rounded-md flex items-center justify-center shadow-sm group-hover:bg-[#F0E19A] transition-colors rotate-1">
                                        <Book className="w-6 h-6 text-[#5D4037]" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-[#5D4037]">{book.title}</h3>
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
                    // 등록된 책이 없을 때
                    <div className="text-center py-20 bg-[#FDFBF7] rounded-[2rem] border-2 border-dashed border-[#E0DCC8]">
                        <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-[#8B735B]">아직 서재에 책이 한 권도 없네요.</p>
                        <Link href="/write">
                            <button className="mt-6 px-6 py-2 bg-[#5D4037] text-white rounded-full text-sm font-bold shadow-md hover:scale-105 transition-all">첫 책 등록하기 ✨</button>
                        </Link>
                    </div>
                )
            ) : (
                // 독서 기록 탭 내용
                logs.length > 0 ? (
                    <div className="space-y-4">
                        {logs.map((log) => (
                            <motion.div
                                key={log.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="diary-card p-6 space-y-3 relative group border border-[#E0DCC8]"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-[#8FA998] bg-[#8FA998]/10 px-2 py-1 rounded-full">
                                            {log.books?.title}
                                        </span>
                                        <span className="text-xs text-gray-400">{new Date(log.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        {/* 삭제 버튼 */}
                                        <button
                                            onClick={() => handleDeleteLog(log.id)}
                                            className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                            title="기록 삭제"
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
                                <p className="text-sm text-[#8B735B] whitespace-pre-wrap leading-relaxed">{log.thoughts}</p>
                                <div className="text-xs text-gray-400 pt-2 border-t border-[#F0EBE0]">
                                    <span className="flex items-center gap-1">
                                        <BookOpen className="w-3 h-3" /> {log.start_page}p - {log.end_page}p
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    // 작성된 기록이 없을 때
                    <div className="text-center py-20 bg-[#FDFBF7] rounded-[2rem] border-2 border-dashed border-[#E0DCC8]">
                        <Edit className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-[#8B735B]">아직은 텅 빈 일기장이에요.</p>
                        <Link href="/write">
                            <button className="mt-6 px-6 py-2 bg-[#5D4037] text-white rounded-full text-sm font-bold shadow-md hover:scale-105 transition-all">오늘의 기록 시작하기</button>
                        </Link>
                    </div>
                )
            )}
        </div>
    );
}
