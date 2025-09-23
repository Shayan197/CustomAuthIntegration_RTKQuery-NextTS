'use client';

import { ReactNode, useEffect } from 'react';
import { Provider } from 'react-redux';
import { login } from '@/redux/features/authSlice';
import { useAppDispatch } from '@/redux/hooks';
import { store } from '@/redux/store';

type ProvidersProps = {
    children: ReactNode;
};

// =======================
// Rehydration Component
// =======================
const Rehydration = ({ children }: { children: ReactNode }) => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        try {
            const accessToken = localStorage.getItem('accessToken');
            const refreshToken = localStorage.getItem('refreshToken');

            if (accessToken && refreshToken) {
                // ✅ redux ko sync karo localStorage ke saath
                dispatch(login({ accessToken, refreshToken }));
            }
        } catch (err) {
            console.error('Rehydration error:', err);
        }
    }, [dispatch]);

    return <>{children}</>;
};

// =======================
// Main Providers Wrapper
// =======================
const Providers = ({ children }: ProvidersProps) => {
    return (
        <Provider store={store}>
            <Rehydration>{children}</Rehydration>
        </Provider>
    );
};

export default Providers;
