// app/(protected)/layout.tsx
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAppSelector } from '@/redux/hooks';

const ProtectedLayout = ({ children }: { children: React.ReactNode }): React.JSX.Element => {
    const router = useRouter();
    const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
    const isSessionExpired = useAppSelector((state) => state.auth.isSessionExpired);
    useEffect(() => {
        if (isSessionExpired) {
            router.push('/login?sessionExpired=true');
            return;
        }

        if (!isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, isSessionExpired, router]);

    return <div className="protected-layout">{children}</div>;
};
export default ProtectedLayout;
