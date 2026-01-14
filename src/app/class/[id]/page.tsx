'use client';

import { useState, useEffect, use } from 'react';
import { motion } from 'framer-motion';
import { Users, Copy, BookOpen, Crown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';

export default function ClassDashboardPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [classInfo, setClassInfo] = useState<any>(null);
    const [members, setMembers] = useState<any[]>([]);

    useEffect(() => {
        if (user && id) {
            fetchClassData();
        }
    }, [user, id]);

    const fetchClassData = async () => {
        // 1. Fetch Class Info
        const { data: cls, error: clsError } = await supabase
            .from('classes')
            .select('*')
            .eq('id', id)
            .single();

        if (clsError || !cls) {
            alert('반 정보를 찾을 수 없습니다.');
            router.push('/class');
            return;
        }
        setClassInfo(cls);

        // 2. Fetch Members & Profiles
        // Supabase join notation is tricky for auth.users linking to profiles if not FK.
        // Assuming profiles.id = auth.users.id

        const { data: memberData, error: memError } = await supabase
            .from('class_members')
            .select('role, user_id')
            .eq('class_id', id);

        if (memberData) {
            const userIds = memberData.map(m => m.user_id);

            // Fetch Profiles
            const { data: profiles } = await supabase
                .from('profiles')
                .select('id, nickname, avatar_url')
                .in('id', userIds);

            // Fetch Latest Book for each user
            const { data: books } = await supabase
                .from('books')
                .select('user_id, title, status, created_at')
                .in('user_id', userIds)
                .order('created_at', { ascending: false });

            // Fetch Total Logs Count to show "effort"
            // (Optional optimization: group by user_id count)

            // Combine Data
            const combined = memberData.map(member => {
                const profile = profiles?.find(p => p.id === member.user_id);
                // Simple logic: find *first* book for this user in the fetched list (since list is ordered desc)
                const latestBook = books?.find(b => b.user_id === member.user_id);

                return {
                    ...member,
                    nickname: profile?.nickname || '익명의 친구',
                    avatarUrl: profile?.avatar_url,
                    latestBook
                };
            });

            // Sort: Admin first, then alphabetical or joined_at
            combined.sort((a, b) => (a.role === 'admin' ? -1 : 1));
            setMembers(combined);
        }
        setLoading(false);
    };

    const copyCode = () => {
        if (classInfo?.invite_code) {
            navigator.clipboard.writeText(classInfo.invite_code);
            alert('초대 코드가 복사되었습니다.');
        }
    };

    if (loading) return <div className="text-center py-20 text-gray-400">교실 문을 열고 있어요...</div>;

    const isAdmin = classInfo?.instructor_id === user?.id;

    return (
        <div className="space-y-6 py-4">
            {/* Header */}
            <div className="diary-card p-6 bg-[#5D4037] text-white overflow-hidden relative">
                <div className="relative z-10">
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-[#F3E5AB] text-sm font-bold flex items-center gap-1 mb-1">
                                <Users className="w-4 h-4" />
                                우리 반 독서 모임
                            </span>
                            <h2 className="text-3xl font-bold mb-2">{classInfo.name}</h2>
                            <p className="text-[#E0DCC8] text-sm">{members.length}명의 친구들이 함께 읽고 있어요</p>
                        </div>
                        {isAdmin && (
                            <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/20 text-center">
                                <p className="text-xs text-[#E0DCC8] mb-1">초대 코드</p>
                                <button
                                    onClick={copyCode}
                                    className="flex items-center gap-2 font-mono text-xl font-bold hover:text-[#F3E5AB] transition-colors"
                                >
                                    {classInfo.invite_code}
                                    <Copy className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                {/* Deco */}
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <BookOpen className="w-32 h-32" />
                </div>
            </div>

            {/* Members Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {members.map((member) => (
                    <motion.div
                        key={member.user_id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`diary-card p-4 relative flex flex-col ${member.user_id === user?.id ? 'border-2 border-[#8FA998]' : ''}`}
                    >
                        {member.role === 'admin' && (
                            <div className="absolute top-2 right-2 text-[#F3E5AB] drop-shadow-sm tooltip" title="선생님">
                                <Crown className="w-5 h-5 fill-current" />
                            </div>
                        )}

                        <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold
                                ${member.user_id === user?.id ? 'bg-[#8FA998] text-white' : 'bg-[#F0EBE0] text-[#5D4037]'}`}
                            >
                                {member.nickname[0]}
                            </div>
                            <div>
                                <h3 className="font-bold text-[#5D4037]">{member.nickname}</h3>
                                <p className="text-xs text-[#8B735B]">
                                    {member.role === 'admin' ? '선생님' : '학생'}
                                </p>
                            </div>
                        </div>

                        <div className="mt-auto bg-[#FDFBF7] p-3 rounded-xl border border-[#F0EBE0]">
                            {member.latestBook ? (
                                <>
                                    <p className="text-xs text-[#8B735B] mb-1">지금 읽고 있는 책</p>
                                    <p className="font-bold text-[#5D4037] line-clamp-1">{member.latestBook.title}</p>
                                    <div className="mt-2 text-xs">
                                        <span className={`px-2 py-0.5 rounded-full ${member.latestBook.status === 'completed'
                                                ? 'bg-[#8FA998] text-white'
                                                : 'bg-[#F3E5AB] text-[#5D4037]'
                                            }`}>
                                            {member.latestBook.status === 'completed' ? '완독했어요! 🏆' : '열심히 읽는 중 📖'}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-gray-400 py-2 text-center">아직 등록된 책이 없어요</p>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
