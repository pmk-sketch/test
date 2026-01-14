'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, Key, ArrowRight, School, ChevronRight, Copy } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';

export default function ClassPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [view, setView] = useState<'list' | 'create' | 'join'>('list');
    const [loading, setLoading] = useState(true);
    const [myClasses, setMyClasses] = useState<any[]>([]);

    // Create Form State
    const [className, setClassName] = useState('');

    // Join Form State
    const [inviteCode, setInviteCode] = useState('');

    useEffect(() => {
        if (user) {
            fetchClasses();
        }
    }, [user]);

    const fetchClasses = async () => {
        setLoading(true);
        // Fetch classes where user is a member
        const { data: memberData, error } = await supabase
            .from('class_members')
            .select('role, joined_at, classes(id, name, instructor_id, invite_code)')
            .eq('user_id', user?.id);

        if (memberData) {
            const classes = memberData.map((item: any) => ({
                ...item.classes,
                role: item.role,
                joined_at: item.joined_at
            }));
            setMyClasses(classes);
        }
        setLoading(false);
    };

    const handleCreateClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !className) return;

        try {
            // 1. Create Class
            // Generate a random 6-char code
            const code = Math.random().toString(36).substring(2, 8).toUpperCase();

            const { data: classData, error: classError } = await supabase
                .from('classes')
                .insert([{
                    name: className,
                    instructor_id: user.id,
                    invite_code: code
                }])
                .select()
                .single();

            if (classError) throw classError;

            // 2. Add creator as admin member
            const { error: memberError } = await supabase
                .from('class_members')
                .insert([{
                    class_id: classData.id,
                    user_id: user.id,
                    role: 'admin'
                }]);

            if (memberError) throw memberError;

            alert(`'${className}' 반이 생성되었습니다!`);
            setView('list');
            fetchClasses();
            setClassName('');
        } catch (error) {
            console.error(error);
            alert('반 생성 중 오류가 발생했습니다.');
        }
    };

    const handleJoinClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !inviteCode) return;

        try {
            // 1. Find Class by Code
            const { data: classData, error: findError } = await supabase
                .from('classes')
                .select('id, name')
                .eq('invite_code', inviteCode.toUpperCase())
                .single();

            if (findError || !classData) {
                alert('유효하지 않은 초대 코드입니다.');
                return;
            }

            // 2. Check if already joined (Unique constraint catch or explicit check)
            // (Database unique constraint will catch this, but explicit is nicer UX)

            // 3. Join Class
            const { error: joinError } = await supabase
                .from('class_members')
                .insert([{
                    class_id: classData.id,
                    user_id: user.id,
                    role: 'member'
                }]);

            if (joinError) {
                if (joinError.code === '23505') { // Unique violation
                    alert('이미 가입된 반입니다.');
                } else {
                    throw joinError;
                }
            } else {
                alert(`'${classData.name}' 반에 가입되었습니다! 환영합니다.`);
                setView('list');
                fetchClasses();
                setInviteCode('');
            }
        } catch (error) {
            console.error(error);
            alert('가입 중 오류가 발생했습니다.');
        }
    };

    if (loading) return <div className="text-center py-20 text-gray-400">학급 정보를 불러오고 있어요...</div>;

    return (
        <div className="space-y-6 py-4">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#5D4037]">우리 반 도서관</h2>
                {view === 'list' && (
                    <div className="flex gap-2">
                        <button
                            onClick={() => setView('join')}
                            className="text-sm bg-white border border-[#E0DCC8] px-3 py-1.5 rounded-full text-[#8B735B] hover:bg-[#F0EBE0] transition-colors"
                        >
                            초대 코드로 가입
                        </button>
                        <button
                            onClick={() => setView('create')}
                            className="text-sm bg-[#8FA998] text-white px-3 py-1.5 rounded-full hover:bg-[#7D9686] transition-colors"
                        >
                            반 만들기
                        </button>
                    </div>
                )}
            </div>

            {/* Content Views */}
            {view === 'list' && (
                myClasses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {myClasses.map((cls) => (
                            <Link href={`/class/${cls.id}`} key={cls.id}>
                                <motion.div
                                    whileHover={{ scale: 1.02 }}
                                    className="diary-card p-6 cursor-pointer hover:shadow-md transition-all group"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="bg-[#F3E5AB] p-3 rounded-xl">
                                            <School className="w-6 h-6 text-[#5D4037]" />
                                        </div>
                                        {cls.role === 'admin' && (
                                            <span className="px-2 py-1 bg-[#5D4037] text-white text-xs rounded-full">선생님</span>
                                        )}
                                    </div>
                                    <h3 className="text-xl font-bold text-[#5D4037] mb-1">{cls.name}</h3>
                                    <p className="text-sm text-[#8B735B] mb-4">
                                        {new Date(cls.joined_at).toLocaleDateString()} 가입
                                    </p>
                                    <div className="flex items-center text-[#8FA998] text-sm font-medium group-hover:gap-2 transition-all">
                                        입장하기 <ChevronRight className="w-4 h-4" />
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-[#FDFBF7] rounded-[2rem] border-2 border-dashed border-[#E0DCC8]">
                        <Users className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-[#8B735B]">아직 가입된 반이 없어요.</p>
                        <div className="mt-6 flex flex-col gap-3 justify-center items-center">
                            <button
                                onClick={() => setView('join')}
                                className="w-48 py-3 bg-[#5D4037] text-white rounded-xl font-medium shadow-sm hover:bg-[#4E342E] transition-colors flex items-center justify-center gap-2"
                            >
                                <Key className="w-4 h-4" />
                                초대 코드로 입장하기
                            </button>
                            <span className="text-xs text-gray-400">또는</span>
                            <button
                                onClick={() => setView('create')}
                                className="w-48 py-3 bg-white border-2 border-[#E0DCC8] text-[#8B735B] rounded-xl font-medium hover:bg-[#F0EBE0] transition-colors flex items-center justify-center gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                새로운 반 만들기
                            </button>
                        </div>
                    </div>
                )
            )}

            {view === 'create' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="diary-card p-6 bg-white max-w-lg mx-auto">
                    <h3 className="text-xl font-bold mb-4">새로운 반 만들기</h3>
                    <form onSubmit={handleCreateClass} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-[#8B735B]">반 이름</label>
                            <input
                                required
                                value={className}
                                onChange={(e) => setClassName(e.target.value)}
                                placeholder="예: 5학년 3반 독서클럽"
                                className="w-full p-3 border-2 border-[#E0DCC8] rounded-xl focus:border-[#8FA998] outline-none"
                            />
                        </div>
                        <div className="flex gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setView('list')}
                                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium"
                            >
                                취소
                            </button>
                            <button
                                type="submit"
                                className="flex-1 py-3 bg-[#8FA998] text-white rounded-xl font-medium hover:bg-[#7D9686]"
                            >
                                만들기
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}

            {view === 'join' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="diary-card p-6 bg-white max-w-lg mx-auto">
                    <h3 className="text-xl font-bold mb-4">초대 코드로 입장하기</h3>
                    <form onSubmit={handleJoinClass} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-[#8B735B]">초대 코드</label>
                            <input
                                required
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value)}
                                placeholder="선생님께 받은 6자리 코드를 입력하세요"
                                className="w-full p-3 border-2 border-[#E0DCC8] rounded-xl focus:border-[#8FA998] outline-none uppercase tracking-widest text-center text-lg"
                                maxLength={6}
                            />
                        </div>
                        <div className="flex gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setView('list')}
                                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium"
                            >
                                취소
                            </button>
                            <button
                                type="submit"
                                className="flex-1 py-3 bg-[#5D4037] text-white rounded-xl font-medium hover:bg-[#4E342E]"
                            >
                                입장하기
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}
        </div>
    );
}
