'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { useHasMounted } from '@/hooks/useHasMounted';
import { useAppSelector } from '@/redux/hooks';

const RootPage = (): React.JSX.Element => {
    const router = useRouter();
    const hasMounted = useHasMounted();
    const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
    const isAuthInitialized = useAppSelector((s) => s.auth.isAuthInitialized);
    const isSessionExpired = useAppSelector((s) => s.auth.isSessionExpired);

    useEffect(() => {
        if (!hasMounted) return;
        if (!isAuthInitialized) return;

        if (isSessionExpired) {
            router.replace('/login?sessionExpired=true');
        } else if (isAuthenticated) {
            router.replace('/homepage');
        } else {
            router.replace('/login');
        }
    }, [hasMounted, isAuthInitialized, isAuthenticated, isSessionExpired, router]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div>Redirecting...</div>
        </div>
    );
};

export default RootPage;
