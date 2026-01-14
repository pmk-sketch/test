'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, Edit3, Award } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
// 학생 인증 정보를 사용하기 위해 Hook을 가져옵니다.
import { useStudent } from '@/context/StudentContext';
import SplineHero from '@/components/SplineHero';

/**
 * 앱의 메인 화면(대시보드)입니다.
 * 학생의 독서 통계, 최근 기록, 완독 현황 등을 한눈에 보여줍니다.
 */
export default function Home() {
  // 핀번호 로그인을 통해 저장된 학생 정보를 가져옵니다.
  const { student, loading: authLoading } = useStudent();

  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({ streak: 0, totalBooks: 0, totalChars: 0 });
  const [latestBook, setLatestBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 학생 정보가 있으면 데이터베이스에서 기록을 가져옵니다.
  useEffect(() => {
    if (student) {
      const fetchData = async () => {
        setLoading(true);
        try {
          // 1. 최근 독서 기록 5개 가져오기
          const { data: logsData } = await supabase
            .from('reading_logs')
            .select('*, books(title)')
            .eq('student_id', student.id) // student_id로 필터링
            .order('created_at', { ascending: false })
            .limit(5);

          if (logsData) setLogs(logsData);

          // 2. 통계 데이터 계산 (스트릭, 총 권수 등)
          const { data: allLogs } = await supabase
            .from('reading_logs')
            .select('read_date, thoughts')
            .eq('student_id', student.id)
            .order('read_date', { ascending: false });

          const { count: bookCount } = await supabase
            .from('books')
            .select('*', { count: 'exact', head: true })
            .eq('student_id', student.id);

          // 3. 가장 최근에 읽은 책 (독후감 작성 유도용)
          const { data: recentBooks } = await supabase
            .from('books')
            .select('*')
            .eq('student_id', student.id)
            .order('created_at', { ascending: false })
            .limit(1);

          if (recentBooks && recentBooks.length > 0) {
            setLatestBook(recentBooks[0]);
          }

          if (allLogs) {
            // 연속 독서일(스트릭) 계산
            let streak = 0;
            const uniqueDates = Array.from(new Set(allLogs.map(l => l.read_date)));
            const today = new Date().toISOString().split('T')[0];

            let checkDate = new Date();
            for (let i = 0; i < uniqueDates.length; i++) {
              const dateStr = checkDate.toISOString().split('T')[0];
              if (uniqueDates.includes(dateStr)) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
              } else if (i === 0 && dateStr === today) {
                checkDate.setDate(checkDate.getDate() - 1);
                continue;
              } else {
                break;
              }
            }

            // 총 기록한 글자 수 계산
            const totalChars = allLogs.reduce((acc, curr) => acc + (curr.thoughts?.length || 0), 0);

            setStats({
              streak,
              totalBooks: bookCount || 0,
              totalChars
            });
          }
        } catch (err) {
          console.error('데이터 불러오기 실패:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    } else {
      // 로그인 정보가 없으면 로딩 종료
      if (!authLoading) setLoading(false);
    }
  }, [student, authLoading]);

  // 로그인하지 않은 경우 보여줄 화면
  if (!authLoading && !student) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-6 text-center">
        <div className="bg-[#F0EBE0] p-8 rounded-full">
          <BookOpen className="w-16 h-16 text-[#5D4037]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#5D4037]">반가워요!</h2>
          <p className="text-[#8B735B] mt-2">나만의 독서 일기를 쓰기 위해 로그인이 필요해요.</p>
        </div>
        <Link href="/login">
          <button className="bg-[#5D4037] text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:scale-105 transition-all">
            로그인하러 가기 ✨
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4">
      {/* 귀여운 3D 캐릭터가 있는 히어로 영역 */}
      <SplineHero />

      {/* 요약 통계 카드 영역 */}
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

      {/* 최근 활동 목록 영역 */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-xl font-bold flex items-center gap-2 text-[#5D4037]">
            <Edit3 className="w-5 h-5" />
            최근 나의 기록
          </h2>
          <Link href="/library" className="text-sm text-[#8B735B] hover:underline underline-offset-4">모두 보기</Link>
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
          // 기록이 없을 때 보여줄 안내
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

      {/* 완독 책이 있을 때 독후감 작성을 권유하는 배너 */}
      {latestBook && (
        <section className="diary-card p-6 bg-[#FDFBF7] relative overflow-hidden border border-[#E0DCC8]">
          <div className="relative z-10 flex items-start gap-4">
            <div className="bg-[#F3E5AB] p-3 rounded-xl rotate-3 shadow-sm">
              <Award className="w-8 h-8 text-[#5D4037]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#5D4037]">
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
          <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-[#8FA998]/10 rounded-full blur-2xl" />
        </section>
      )}
    </div>
  );
}
