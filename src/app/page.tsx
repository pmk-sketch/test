'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, Edit3, Award, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import SplineHero from '@/components/SplineHero';

export default function Home() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({ streak: 0, totalBooks: 0, totalChars: 0 });
  const [latestBook, setLatestBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const fetchData = async () => {
        // 1. 최근 기록 가져오기
        const { data: logsData } = await supabase
          .from('reading_logs')
          .select('*, books(title)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (logsData) setLogs(logsData);

        // 2. 통계 계산을 위한 전체 날짜 데이터와 책 데이터 가져오기
        const { data: allLogs } = await supabase
          .from('reading_logs')
          .select('read_date, thoughts')
          .eq('user_id', user.id)
          .order('read_date', { ascending: false });

        const { count: bookCount } = await supabase
          .from('books')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        // 3. 최근에 읽고 있는/완료한 책 가져오기 (리뷰 작성용) - status 상관없이 가장 최근 책
        const { data: recentBooks } = await supabase
          .from('books')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1);

        if (recentBooks && recentBooks.length > 0) {
          setLatestBook(recentBooks[0]);
        }

        if (allLogs) {
          // 스트릭 계산 (간단한 버전: 오늘부터 거꾸로 연속된 날짜 체크)
          let streak = 0;
          const uniqueDates = Array.from(new Set(allLogs.map(l => l.read_date)));
          const today = new Date().toISOString().split('T')[0];

          let checkDate = new Date();
          // 만약 마지막 기록이 어제나 오늘인 경우에만 스트릭 시작
          for (let i = 0; i < uniqueDates.length; i++) {
            const dateStr = checkDate.toISOString().split('T')[0];
            if (uniqueDates.includes(dateStr)) {
              streak++;
              checkDate.setDate(checkDate.getDate() - 1);
            } else if (i === 0 && dateStr === today) {
              // 오늘 기록이 없으면 어제부터 체크
              checkDate.setDate(checkDate.getDate() - 1);
              continue;
            } else {
              break;
            }
          }

          // 총 글자 수 계산
          const totalChars = allLogs.reduce((acc, curr) => acc + (curr.thoughts?.length || 0), 0);

          setStats({
            streak,
            totalBooks: bookCount || 0,
            totalChars
          });
        }

        setLoading(false);
      };
      fetchData();
    } else {
      setLoading(false);
    }
  }, [user]);
  return (
    <div className="space-y-8 py-4">
      {/* 3D Hero Section */}
      <SplineHero />

      {/* 요약 대시보드 카드 */}
      <section className="grid grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="diary-card p-6 flex flex-col items-center text-center space-y-2 bg-[#F3E5AB]/30"
        >
          <div className="bg-[#F3E5AB] p-3 rounded-full">
            <Calendar className="w-6 h-6 text-[#5D4037]" />
          </div>
          <span className="text-sm font-medium">연속 기록</span>
          <p className="text-2xl font-bold">{stats.streak}일째</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="diary-card p-6 flex flex-col items-center text-center space-y-2 bg-[#8FA998]/20"
        >
          <div className="bg-[#8FA998] p-3 rounded-full text-white">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="text-sm font-medium">읽은 책</span>
          <p className="text-2xl font-bold">{stats.totalBooks}권</p>
        </motion.div>
      </section>

      {/* 친구들과 함께하기 배너 */}
      <Link href="/class">
        <motion.section
          whileHover={{ scale: 1.02 }}
          className="diary-card p-4 bg-[#5D4037] text-white flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="bg-[#F3E5AB] p-2 rounded-lg">
              {/* Users icon imported from lucide-react */}
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5D4037" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
            </div>
            <div>
              <h3 className="font-bold">우리 반 도서관 가기</h3>
              <p className="text-xs text-[#E0DCC8]">친구들과 독서 기록을 공유해보세요</p>
            </div>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </motion.section>
      </Link>

      {/* 누적 성취 보드 (글자 수) */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="diary-card p-6 bg-[#FDFBF7] border-2 border-[#F3E5AB]"
      >
        <div className="flex items-center gap-3">
          <div className="bg-[#F3E5AB] p-2 rounded-lg">
            <Award className="w-5 h-5 text-[#5D4037]" />
          </div>
          <div>
            <p className="text-xs text-[#8B735B] font-medium">내가 쌓아온 생각의 깊이</p>
            <p className="text-lg font-bold text-[#5D4037]">총 {stats.totalChars.toLocaleString()}글자의 기록</p>
          </div>
        </div>
      </motion.section>

      {/* 최근 활동 / 기록하기 버튼 가이드 */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Edit3 className="w-5 h-5" />
            최근 나의 기록
          </h2>
          <button className="text-sm text-[#8B735B] hover:underline underline-offset-4">모두 보기</button>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-400">나의 기록을 가져오고 있어요...</div>
        ) : logs.length > 0 ? (
          <div className="space-y-4">
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="diary-card p-6 space-y-3"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-[#8FA998] bg-[#8FA998]/10 px-2 py-1 rounded-full">
                    {log.books?.title}
                  </span>
                  <span className="text-xs text-gray-400">{new Date(log.created_at).toLocaleDateString()}</span>
                </div>
                {log.memorable_sentence && (
                  <p className="text-[#5D4037] font-medium italic border-l-4 border-[#F3E5AB] pl-3 py-1">
                    "{log.memorable_sentence}"
                  </p>
                )}
                <p className="text-sm text-[#8B735B] line-clamp-2">{log.thoughts}</p>
                <div className="flex items-center gap-4 text-xs text-gray-400 pt-2 border-t border-[#F0EBE0]">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> {log.start_page}p - {log.end_page}p
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <Link href="/write">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="diary-card p-6 border-dashed border-2 flex flex-col items-center justify-center space-y-3 cursor-pointer hover:bg-[#FDFBF7]"
            >
              <div className="p-4 bg-[#F0EBE0] rounded-full">
                <Edit3 className="w-8 h-8 text-[#5D4037]" />
              </div>
              <p className="text-lg font-medium text-[#5D4037]">새로운 독서 기록 남기기</p>
              <p className="text-sm text-[#8B735B]">오늘 읽은 소중한 내용을 담아보세요</p>
            </motion.div>
          </Link>
        )}
      </section>

      {/* 완독 축하 / 독후감 작성 유도 세션 */}
      {latestBook && (
        <section className="diary-card p-6 bg-[#FDFBF7] relative overflow-hidden">
          <div className="relative z-10 flex items-start gap-4">
            <div className="bg-[#F3E5AB] p-3 rounded-xl rotate-3 shadow-sm">
              <Award className="w-8 h-8 text-[#5D4037]" />
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {latestBook.status === 'completed'
                  ? `축하해요! '${latestBook.title}'를 다 읽으셨네요`
                  : `'${latestBook.title}'를 흥미롭게 읽고 계시군요!`}
              </h3>
              <p className="text-sm text-[#8B735B] mt-1">지금 바로 나만의 소중한 독후감을 남겨보세요.</p>
              <Link href={`/review?bookId=${latestBook.id}&title=${encodeURIComponent(latestBook.title)}`}>
                <button className="mt-4 px-4 py-2 bg-[#5D4037] text-white rounded-full text-sm font-medium hover:bg-[#4E342E] transition-colors">
                  독후감 작성하기
                </button>
              </Link>
            </div>
          </div>
          {/* 장식용 말풍선 느낌 */}
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-[#8FA998]/10 rounded-full blur-2xl" />
        </section>
      )}
    </div>
  );
}
