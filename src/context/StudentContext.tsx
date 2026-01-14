'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

// 학생 정보 타입 정의
interface Student {
    id: string;
    name: string;
}

// Context에서 제공할 데이터들의 타입
interface StudentContextType {
    student: Student | null;
    loading: boolean;
    login: (name: string, pin: string) => Promise<boolean>;
    logout: () => void;
}

// 초기값과 함께 Context 생성
const StudentContext = createContext<StudentContextType | undefined>(undefined);

// 컴포넌트에서 쉽게 사용할 수 있도록 만든 Hook
export const useStudent = () => {
    const context = useContext(StudentContext);
    if (!context) {
        throw new Error('useStudent must be used within a StudentProvider');
    }
    return context;
};

// 학생 인증 시스템을 전체 앱에 뿌려주는 감싸개(Provider)
export function StudentProvider({ children }: { children: React.ReactNode }) {
    const [student, setStudent] = useState<Student | null>(null);
    const [loading, setLoading] = useState(true);

    // 앱이 처음 켜질 때 로컬 저장소에서 로그인 정보를 가져옴
    useEffect(() => {
        const savedStudent = localStorage.getItem('student_session');
        if (savedStudent) {
            setStudent(JSON.parse(savedStudent));
        }
        setLoading(false);
    }, []);

    // 로그인 기능: 이름과 핀번호가 맞는지 확인
    const login = async (name: string, pin: string) => {
        try {
            const { data, error } = await supabase
                .from('students')
                .select('id, name')
                .eq('name', name)
                .eq('pin', pin)
                .single();

            if (error || !data) {
                console.error('로그인 실패:', error);
                return false;
            }

            // 로그인 성공 시 상태 업데이트 및 로컬 저장소 저장
            setStudent(data);
            localStorage.setItem('student_session', JSON.stringify(data));
            return true;
        } catch (err) {
            console.error('로그인 중 오류 발생:', err);
            return false;
        }
    };

    // 로그아웃 기능: 정보 삭제
    const logout = () => {
        setStudent(null);
        localStorage.removeItem('student_session');
    };

    return (
        <StudentContext.Provider value={{ student, loading, login, logout }}>
            {children}
        </StudentContext.Provider>
    );
}
