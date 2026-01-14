'use client';

import ReviewForm from '@/components/ReviewForm';
import { Suspense } from 'react';

export default function ReviewPage() {
    return (
        <div className="py-4">
            <Suspense fallback={<div>불러오는 중...</div>}>
                <ReviewForm />
            </Suspense>
        </div>
    );
}
