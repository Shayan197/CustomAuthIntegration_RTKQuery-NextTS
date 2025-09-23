// app/(protected)/layout.tsx
'use client';
import { redirect } from 'next/navigation';
import React from 'react';
import { useAppSelector } from '@/redux/hooks';

const ProtectedLayout = ({ children }: { children: React.ReactNode }): React.JSX.Element => {
    const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
    const isSessionExpired = useAppSelector((state) => state.auth.isSessionExpired);
    if (isSessionExpired) {
        redirect('/login?sessionExpired=true');
    }
    if (!isAuthenticated) {
        redirect('/login');
    }

    return <div className="protected-layout">{children}</div>;
};
export default ProtectedLayout;
