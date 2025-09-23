'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { useAppSelector } from '@/redux/hooks';

const RootPage = (): React.JSX.Element => {
    const router = useRouter();
    const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
    const isSessionExpired = useAppSelector((s) => s.auth.isSessionExpired);

    useEffect(() => {
        // Priority:
        // 1) if session expired -> show login with query
        // 2) if authenticated -> go to homepage (protected)
        // 3) otherwise -> go to login (auth)
        if (isSessionExpired) {
            router.replace('/login?sessionExpired=true');
        } else if (isAuthenticated) {
            router.replace('/homepage');
        } else {
            router.replace('/login');
        }
    }, [isAuthenticated, isSessionExpired, router]);

    // while redirecting, render nothing or a small skeleton
    return (
        <div className="min-h-screen flex items-center justify-center">
            <div>Redirecting…</div>
        </div>
    );
};

export default RootPage;
