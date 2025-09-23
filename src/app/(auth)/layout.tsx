// app/(auth)/layout.tsx
'use client';
import { redirect } from 'next/navigation';
import React from 'react';

import { useAppSelector } from '@/redux/hooks';

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
    const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
    // const isSessionExpired = useAppSelector((state) => state.auth.isSessionExpired);

    if (isAuthenticated) {
        redirect('/homepage');
    }

    return <div className="auth-layout">{children}</div>;
};
export default AuthLayout;
